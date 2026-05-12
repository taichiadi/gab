'use client'

import { useState } from 'react'
import type { GeneratedListing } from '@/types/listing'

type CopyState = 'idle' | 'copied'

function CopyButton({ text, label = 'コピー' }: { text: string; label?: string }) {
  const [state, setState] = useState<CopyState>('idle')

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setState('copied')
    setTimeout(() => setState('idle'), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
    >
      {state === 'copied' ? '✓ コピー済み' : label}
    </button>
  )
}

function Section({ title, content }: { title: string; content: string }) {
  if (!content) return null
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">{title}</h3>
        <CopyButton text={content} />
      </div>
      <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-3 border border-gray-200">
        {content}
      </pre>
    </div>
  )
}

type Props = {
  result: GeneratedListing | null
  streamingText: string
  isLoading: boolean
  onSave: () => void
  isSaving: boolean
  savedItemId: string | null
}

export function ListingResult({ result, streamingText, isLoading, onSave, isSaving, savedItemId }: Props) {
  // ストリーミング中
  if (isLoading) {
    return (
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-500">Claude が生成中...</span>
        </div>
        <pre className="text-sm text-gray-800 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-4 border border-gray-200 min-h-[200px]">
          {streamingText}
          <span className="animate-pulse text-blue-500">▋</span>
        </pre>
      </div>
    )
  }

  // 未生成
  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400 gap-2">
        <span className="text-3xl">✦</span>
        <p className="text-sm">左のフォームを入力して「英文を生成する」を押してください</p>
      </div>
    )
  }

  const fullText = [
    `TITLE:\n${result.title}`,
    `ITEM DESCRIPTION:\n${result.itemDescription}`,
    `SPECIFICATIONS:\n${result.specifications}`,
    `SHIPPING:\n${result.shipping}`,
    `PAYMENT:\n${result.payment}`,
  ].join('\n\n---\n\n')

  const titleOver = result.title.length > 80

  return (
    <div>
      {/* タイトル（文字数チェック付き） */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Title</h3>
            <span className={`text-xs font-medium ${titleOver ? 'text-red-600' : 'text-gray-400'}`}>
              {result.title.length}/80文字
              {titleOver && ' ⚠ オーバー'}
            </span>
          </div>
          <CopyButton text={result.title} />
        </div>
        <p className={`text-sm font-medium bg-gray-50 rounded-lg p-3 border ${
          titleOver ? 'border-red-400 text-red-700' : 'border-gray-200 text-gray-800'
        }`}>
          {result.title}
        </p>
      </div>

      <Section title="Item Description" content={result.itemDescription} />
      <Section title="Specifications" content={result.specifications} />
      <Section title="Shipping" content={result.shipping} />
      <Section title="Payment" content={result.payment} />

      {/* アクション */}
      <div className="flex items-center gap-4 pt-2 border-t">
        <CopyButton text={fullText} label="全文をコピー" />
        <span className="text-gray-200">|</span>
        {savedItemId ? (
          <span className="text-xs text-green-600 font-medium">✓ Supabaseに保存済み</span>
        ) : (
          <button
            onClick={onSave}
            disabled={isSaving}
            className="text-xs text-green-700 hover:text-green-900 font-medium disabled:opacity-50 transition-colors"
          >
            {isSaving ? '保存中...' : 'Supabaseに保存する'}
          </button>
        )}
      </div>
    </div>
  )
}
