'use client'

import type { ProductInput, Category, Condition } from '@/types/listing'
import { CATEGORY_LABELS, CONDITION_LABELS } from '@/types/listing'

type Props = {
  value: ProductInput
  onChange: (value: ProductInput) => void
  onSubmit: () => void
  isLoading: boolean
}

const CATEGORIES: Category[] = ['fountain_pen', 'camera', 'watch', 'other']
const CONDITIONS: Condition[] = ['new', 'mint', 'excellent', 'junk']

export function ListingForm({ value, onChange, onSubmit, isLoading }: Props) {
  function set<K extends keyof ProductInput>(field: K, v: ProductInput[K]) {
    onChange({ ...value, [field]: v })
  }

  const isValid = value.maker.trim().length > 0 && value.model.trim().length > 0

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-5">

      {/* カテゴリ */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          商品カテゴリ <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => set('category', cat)}
              className={`py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${
                value.category === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {/* メーカー */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          メーカー <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={value.maker}
          onChange={(e) => set('maker', e.target.value)}
          placeholder="例：Pilot、Nikon、Seiko"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* 型番 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          型番・モデル名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={value.model}
          onChange={(e) => set('model', e.target.value)}
          placeholder="例：Custom 742、F3、SKX007"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* 状態 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          状態 <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          {CONDITIONS.map((cond) => (
            <button
              key={cond}
              type="button"
              onClick={() => set('condition', cond)}
              className={`py-2 px-3 rounded-lg border text-sm transition-colors text-left leading-tight ${
                value.condition === cond
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
            >
              {CONDITION_LABELS[cond]}
            </button>
          ))}
        </div>
      </div>

      {/* 特記事項 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          特記事項
          <span className="ml-1 text-xs text-gray-400 font-normal">（日本語OK）</span>
        </label>
        <textarea
          value={value.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="例：ペン先はF、吸入式、箱・コンバーター付き、インク残あり"
          rows={4}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </div>

      {/* 送信 */}
      <button
        type="submit"
        disabled={isLoading || !isValid}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? '生成中...' : '✦ 英文を生成する'}
      </button>
    </form>
  )
}
