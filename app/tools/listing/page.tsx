'use client'

import { useState, useEffect } from 'react'
import { ListingForm } from '@/components/listing/ListingForm'
import { ListingResult } from '@/components/listing/ListingResult'
import type { ProductInput, GeneratedListing, ListingState } from '@/types/listing'

const STORAGE_KEY = 'gab_last_condition'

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
    saveError: null,  // 追加済み
  })
  const [isSaving, setIsSaving] = useState(false)
  const [savedItemId, setSavedItemId] = useState<string | null>(null)

  // SSR安全: マウント後にlocalStorageからconditionを復元
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as ProductInput['condition'] | null
    if (saved) setState((prev) => ({ ...prev, input: { ...prev.input, condition: saved } }))
  }, [])

  // conditionが変わるたびにlocalStorageへ保存
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, state.input.condition)
  }, [state.input.condition])

  // 生成エラーを3秒後に自動クリア
  useEffect(() => {
    if (!state.error) return
    const t = setTimeout(() => setState((prev) => ({ ...prev, error: null })), 3000)
    return () => clearTimeout(t)
  }, [state.error])

  // 保存エラーを3秒後に自動クリア
  useEffect(() => {
    if (!state.saveError) return
    const t = setTimeout(() => setState((prev) => ({ ...prev, saveError: null })), 3000)
    return () => clearTimeout(t)
  }, [state.saveError])

  function handleInputChange(input: ProductInput) {
    setState((prev) => ({ ...prev, input, result: null, streamingText: '', error: null }))
    setSavedItemId(null)
  }

  async function handleGenerate() {
    setState((prev) => ({ ...prev, isLoading: true, streamingText: '', result: null, error: null }))
    setSavedItemId(null)

    // ── ① ネットワークエラー（fetchそのものが失敗）──
    let res: Response
    try {
      res = await fetch('/api/generate-listing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state.input),
      })
    } catch {
      setState((prev) => ({
        ...prev, isLoading: false,
        error: 'ネットワークエラー: インターネット接続を確認して再試行してください。',
      }))
      return
    }

    // ── ② APIエラー（サーバーが非200を返した）──
    if (!res.ok || !res.body) {
      const text = await res.text()
      setState((prev) => ({
        ...prev, isLoading: false,
        error: `APIエラー (${res.status}): ${text || '生成に失敗しました。再試行してください。'}`,
      }))
      return
    }

    // ── ③ ストリーミング読み取り ──
    try {
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        if (fullText.includes('\n\nERROR:')) {
          const errMsg = fullText.split('\n\nERROR:')[1]?.trim()
          setState((prev) => ({
            ...prev, isLoading: false,
            error: `生成に失敗しました。再試行してください。（${errMsg ?? '不明なエラー'}）`,
          }))
          return
        }
        setState((prev) => ({ ...prev, streamingText: fullText }))
      }

      const parsed = parseStreamedText(fullText)
      setState((prev) => ({ ...prev, result: parsed, streamingText: fullText, isLoading: false }))
    } catch {
      setState((prev) => ({ ...prev, isLoading: false, error: '生成に失敗しました。再試行してください。' }))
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
      if (!res.ok || data.error) throw new Error(data.error ?? '保存に失敗しました。')
      setSavedItemId(data.id ?? 'saved')
    } catch (error) {
      const message = error instanceof Error ? error.message : '保存に失敗しました。'
      setState((prev) => ({ ...prev, saveError: message }))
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
        {/* 生成エラー：赤背景 */}
        {state.error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <span className="mt-0.5">⚠</span>
            <span>{state.error}</span>
          </div>
        )}
        {/* 保存エラー：黄背景（生成エラーと区別） */}
        {state.saveError && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-800 flex items-start gap-2">
            <span className="mt-0.5">⚠</span>
            <span>{state.saveError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">① 商品情報を入力</h2>
            <ListingForm
              value={state.input}
              onChange={handleInputChange}
              onSubmit={handleGenerate}
              isLoading={state.isLoading}
            />
          </div>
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
