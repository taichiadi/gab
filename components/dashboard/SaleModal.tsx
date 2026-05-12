'use client'

import { useState, useEffect } from 'react'
import { calcSaleProfit } from '@/lib/sale-calc'
import type { Item } from '@/types/database'
import type { SaleInput, SaleCalcResult } from '@/types/dashboard'

type Props = {
  item: Item
  onClose: () => void
  onRecorded: () => void
}

const DEFAULT_RATE = 150

export function SaleModal({ item, onClose, onRecorded }: Props) {
  const [form, setForm] = useState<SaleInput>({
    salePriceUsd: item.target_price_usd ?? 0,
    shippingCostJpy: 2000,
    exchangeRate: DEFAULT_RATE,
    soldAt: new Date().toISOString().slice(0, 10),
    platform: 'eBay',
  })
  const [calc, setCalc] = useState<SaleCalcResult | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set<K extends keyof SaleInput>(k: K, v: SaleInput[K]) {
    setForm((p) => ({ ...p, [k]: v }))
  }

  // 入力が変わるたびにリアルタイム計算
  useEffect(() => {
    if (form.salePriceUsd > 0 && form.exchangeRate > 0) {
      setCalc(calcSaleProfit({
        category: item.category,
        purchasePriceJpy: item.purchase_price,
        salePriceUsd: form.salePriceUsd,
        shippingCostJpy: form.shippingCostJpy,
        exchangeRate: form.exchangeRate,
      }))
    } else {
      setCalc(null)
    }
  }, [form, item])

  // 為替レートをAPIから取得
  useEffect(() => {
    fetch('/api/exchange-rate')
      .then((r) => r.json() as Promise<{ usdToJpy?: number }>)
      .then((d) => { if (d.usdToJpy) set('exchangeRate', d.usdToJpy) })
      .catch(() => {})
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.salePriceUsd) { setError('販売価格は必須です。'); return }
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch(`/api/items/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sale', sale: form }),
      })
      const data = await res.json() as { ok?: boolean; error?: string }
      if (data.error) throw new Error(data.error)
      onRecorded()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました。')
    } finally {
      setIsSubmitting(false)
    }
  }

  const fmt = (n: number) => `¥${n.toLocaleString('ja-JP')}`

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-5 py-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">売上を記録する</h2>
            <p className="text-xs text-gray-500 truncate max-w-[260px]">{item.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">販売価格 (USD) <span className="text-red-500">*</span></label>
              <input type="number" min={0} step={0.01} value={form.salePriceUsd} onChange={(e) => set('salePriceUsd', Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">為替レート</label>
              <input type="number" min={1} step={0.01} value={form.exchangeRate} onChange={(e) => set('exchangeRate', Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">国際送料 (円)</label>
              <input type="number" min={0} value={form.shippingCostJpy} onChange={(e) => set('shippingCostJpy', Number(e.target.value))}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">販売日</label>
              <input type="date" value={form.soldAt} onChange={(e) => set('soldAt', e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* リアルタイム利益プレビュー */}
          {calc && (
            <div className={`rounded-xl p-4 ${calc.netProfitJpy >= 0 ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className="text-xs text-gray-500 mb-2">利益プレビュー</p>
              <div className="space-y-1 text-xs text-gray-600">
                <div className="flex justify-between"><span>販売価格（円換算）</span><span>{fmt(calc.salePriceJpy)}</span></div>
                <div className="flex justify-between"><span>仕入れ（税込）</span><span>▲{fmt(calc.purchaseWithTaxJpy)}</span></div>
                <div className="flex justify-between"><span>eBay手数料</span><span>▲{fmt(calc.ebayFeeJpy)}</span></div>
                <div className="flex justify-between"><span>決済手数料(3.5%)</span><span>▲{fmt(calc.paymentFeeJpy)}</span></div>
                <div className="flex justify-between"><span>国際送料</span><span>▲{fmt(form.shippingCostJpy)}</span></div>
              </div>
              <div className={`flex justify-between font-bold text-sm mt-2 pt-2 border-t ${calc.netProfitJpy >= 0 ? 'text-green-700 border-green-200' : 'text-red-700 border-red-200'}`}>
                <span>純利益</span>
                <span>{calc.netProfitJpy >= 0 ? '+' : ''}{fmt(calc.netProfitJpy)}</span>
              </div>
            </div>
          )}

          <button type="submit" disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-green-700 disabled:opacity-50 transition-colors">
            {isSubmitting ? '記録中...' : '売上を確定する'}
          </button>
        </form>
      </div>
    </div>
  )
}
