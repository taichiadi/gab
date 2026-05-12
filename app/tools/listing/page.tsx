'use client'

import { useState } from 'react'
import { ListingForm } from '@/components/listing/ListingForm'
import { ListingResult } from '@/components/listing/ListingResult'
import type { ProductInput, GeneratedListing, ListingState } from '@/types/listing'

const DEFAULT_INPUT: ProductInput = {
  category: 'fountain_pen',
  maker: '',
  model: '',
  condition: 'excellent',
  notes: '',
}

// ストリーミングテキストをセクションごとにパース
function parseStreamedText(text: string): GeneratedListing | null {
  const get = (header: string, next: string) => {
    const re = new RegExp(`${header}\\s*\\n([\\s\\S]+?)(?=\\n${next}|$)`)
    const m = text.match(re)
    return m ? m[1].trim() : ''
  }

  const titleMatch = text.match(/TITLE:\s*\n?(.+?)(?:\n|$)/)
  if (!titleMatch) return null

  return {
    title: titleMatch[1].trim(),
    itemDescription: get('ITEM DESCRIPTION:', 'SPECIFICATIONS:'),
    specifications: get('SPECIFICATIONS:', 'SHIPPING:'),
    shipping: get('SHIPPING:', 'PAYMENT:'),
    payment: get('PAYMENT:', '$END$'),
    generatedAt: new Date().toISOString(),
  }
}

export default function ListingPage() {
  const [state, setState] = useState<ListingState>({
    input: DEFAULT_INPUT,
    result: null,
    streamingText: '',
    isLoading: false,
    error: null,
  })
  const [isSaving, setIsSaving] = useState(false)
  const [savedItemId, setSavedItemId] = useState<string | null>(null)

  function handleInputChange(input: ProductInput) {
    setState((prev) => ({ ...prev, input, result: null, streamingText: '', error: null }))
    setSavedItemId(null)
  }

  async function handleGenerate() {
    setState((prev) => ({
      ...prev,
      isLoading: true,
      streamingText: '',
      result: null,
      error: null,
    }))
    setSavedItemId(null)

    try {
      const res = await fetch('/api/generate-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.input),
      })

      if (!res.ok || !res.body) {
        const text = await res.text()
        throw new Error(text || `APIエラー: ${res.status}`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        // ERRORマーカーが来たら即終了
        if (fullText.includes('\n\nERROR:')) {
          const errMsg = fullText.split('\n\nERROR:')[1]
          throw new Error(errMsg?.trim() || '生成中にエラーが発生しました。')
        }
        setState((prev) => ({ ...prev, streamingText: fullText }))
      }

      const parsed = parseStreamedText(fullText)
      setState((prev) => ({
        ...prev,
        result: parsed,
        streamingText: fullText,
        isLoading: false,
      }))
    } catch (error) {
      const message = error instanceof Error ? error.message : '不明なエラーが発生しました。'
      setState((prev) => ({ ...prev, isLoading: false, error: message }))
    }
  }

  async function handleSave() {
    if (!state.result) return
    setIsSaving(true)

    try {
      const res = await fetch('/api/save-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: state.input, result: state.result }),
      })
      const data = await res.json() as { id?: string; error?: string }

      if (!res.ok || data.error) {
        throw new Error(data.error ?? '保存に失敗しました。')
      }
      setSavedItemId(data.id ?? 'saved')
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存に失敗しました。'
      setState((prev) => ({ ...prev, error: message }))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-lg font-bold text-gray-900">AI 英文説明文ジェネレーター</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            eBay出品用の英文タイトル・説明文を自動生成します（万年筆・カメラ・時計対応）
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {state.error && (
          <div className="mb-5 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <span className="mt-0.5">⚠</span>
            <span>{state.error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* 左：入力フォーム */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">① 商品情報を入力</h2>
            <ListingForm
              value={state.input}
              onChange={handleInputChange}
              onSubmit={handleGenerate}
              isLoading={state.isLoading}
            />
          </div>

          {/* 右：生成結果 */}
          <div className="bg-white rounded-xl shadow-sm border p-6 min-h-[480px]">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">② 生成された英文</h2>
            <ListingResult
              result={state.result}
              streamingText={state.streamingText}
              isLoading={state.isLoading}
              onSave={handleSave}
              isSaving={isSaving}
              savedItemId={savedItemId}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
