'use client'

import { useState, useRef } from 'react'
import type { AddItemInput } from '@/types/dashboard'
import type { Item } from '@/types/database'

type Props = {
  onClose: () => void
  onAdded: () => void
}

const CONDITIONS: { value: Item['condition']; label: string }[] = [
  { value: 'new',      label: '新品' },
  { value: 'like_new', label: '美品' },
  { value: 'good',     label: '良品' },
  { value: 'fair',     label: '並品' },
  { value: 'poor',     label: '難あり' },
]

const CATEGORIES = ['fountain_pen', 'camera', 'watch', 'other']
const CATEGORY_LABELS: Record<string, string> = {
  fountain_pen: '万年筆', camera: 'カメラ', watch: '時計', other: 'その他',
}

export function AddItemModal({ onClose, onAdded }: Props) {
  const [form, setForm] = useState<AddItemInput>({
    name: '', category: 'camera', purchasePriceJpy: 0, condition: 'good', notes: '',
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  function set<K extends keyof AddItemInput>(k: K, v: AddItemInput[K]) {
    setForm((p) => ({ ...p, [k]: v }))
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setImageFile(f)
    setPreview(URL.createObjectURL(f))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) { setError('商品名は必須です。'); return }
    setIsSubmitting(true)
    setError(null)

    try {
      // 1. 写真アップロード（あれば）
      let imageUrl: string | undefined
      if (imageFile) {
        const fd = new FormData()
        fd.append('file', imageFile)
        const upRes = await fetch('/api/upload', { method: 'POST', body: fd })
        const upData = await upRes.json() as { url?: string; error?: string }
        if (upData.error) throw new Error(upData.error)
        imageUrl = upData.url
      }

      // 2. 商品登録
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          purchasePrice: form.purchasePriceJpy,
          condition: form.condition,
          description: form.notes || undefined,
          images: imageUrl ? [imageUrl] : [],
        }),
      })
      const data = await res.json() as { error?: string }
      if (data.error) throw new Error(data.error)

      onAdded()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : '登録に失敗しました。')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-5 py-4 border-b flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900">商品を登録する</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          {/* 写真 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">写真</label>
            {preview
              ? <img src={preview} alt="preview" className="w-full h-40 object-cover rounded-lg mb-2" />
              : <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm mb-2">写真なし</div>
            }
            <button type="button" onClick={() => fileRef.current?.click()}
              className="text-sm text-blue-600 hover:text-blue-800">
              {preview ? '写真を変更' : '写真を追加'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>

          {/* 商品名 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">商品名 <span className="text-red-500">*</span></label>
            <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)}
              placeholder="例：Pilot Custom 742 細字" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* カテゴリ */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">カテゴリ</label>
            <div className="grid grid-cols-4 gap-1.5">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" onClick={() => set('category', c)}
                  className={`py-1.5 rounded-lg border text-xs font-medium transition-colors ${form.category === c ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </div>

          {/* 状態 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">状態</label>
            <div className="flex gap-1.5 flex-wrap">
              {CONDITIONS.map(({ value, label }) => (
                <button key={value} type="button" onClick={() => set('condition', value)}
                  className={`py-1 px-3 rounded-full border text-xs font-medium transition-colors ${form.condition === value ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 仕入れ価格 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">仕入れ価格（税抜・円）</label>
            <input type="number" min={0} value={form.purchasePriceJpy} onChange={(e) => set('purchasePriceJpy', Number(e.target.value))}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>

          {/* メモ */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">メモ（日本語OK）</label>
            <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)}
              placeholder="ペン先、付属品、状態の詳細など"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {isSubmitting ? '登録中...' : '登録する'}
          </button>
        </form>
      </div>
    </div>
  )
}
