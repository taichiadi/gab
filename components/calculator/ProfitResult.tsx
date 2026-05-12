'use client'

import type { CalcProfitResult, ProfitRating } from '@/lib/calcProfit'

type Props = { result: CalcProfitResult }

const RATING: Record<ProfitRating, { label: string; textColor: string; bgColor: string }> = {
  good:    { label: '✅ 良好',   textColor: 'text-green-700',  bgColor: 'bg-green-50 border-green-200' },
  normal:  { label: '⚠️ 普通',  textColor: 'text-yellow-700', bgColor: 'bg-yellow-50 border-yellow-200' },
  caution: { label: '❌ 要検討', textColor: 'text-red-600',    bgColor: 'bg-red-50 border-red-200' },
  loss:    { label: '🚫 赤字',   textColor: 'text-red-800',    bgColor: 'bg-red-100 border-red-300' },
}

function fmt(n: number): string {
  return n.toLocaleString('ja-JP')
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value}</span>
    </div>
  )
}

export function ProfitResult({ result }: Props) {
  const isProfit = result.netProfitJpy >= 0
  const r = RATING[result.rating]

  return (
    <div className="space-y-4">
      {/* 純利益メインKPI */}
      <div className={`rounded-xl p-4 ${isProfit ? 'bg-green-50' : 'bg-red-50'}`}>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">純利益</p>
        <p className={`text-4xl font-bold tabular-nums ${isProfit ? 'text-green-700' : 'text-red-700'}`}>
          {isProfit ? '+' : ''}{fmt(result.netProfitJpy)}円
        </p>
        <div className="flex flex-wrap gap-6 mt-3">
          <div>
            <p className="text-xs text-gray-500">利益率</p>
            <p className="text-xl font-semibold text-gray-800">
              {(result.profitRate * 100).toFixed(1)}%
            </p>
          </div>
          {result.hourlyWageJpy !== null && (
            <div>
              <p className="text-xs text-gray-500">時給換算</p>
              <p className="text-xl font-semibold text-gray-800">
                {fmt(result.hourlyWageJpy)}円/h
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 判定バッジ */}
      <div className={`rounded-lg border px-4 py-2.5 ${r.bgColor}`}>
        <p className={`text-base font-bold ${r.textColor}`}>{r.label}</p>
      </div>

      {/* コスト内訳 */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">コスト内訳</p>
        <div className="bg-gray-50 rounded-lg px-4 py-1">
          <Row label="販売価格（円換算）" value={`${fmt(result.salePriceJpy)}円`} />
          <Row label="仕入れ価格"         value={`▲${fmt(result.purchasePriceJpy)}円`} />
          <Row label="eBay手数料"         value={`▲${fmt(result.ebayFeeJpy)}円`} />
          <Row label="決済手数料（3.5%）" value={`▲${fmt(result.paymentFeeJpy)}円`} />
          <Row label="送料"               value={`▲${fmt(result.shippingCostJpy)}円`} />
          <Row label="梱包費"             value={`▲${fmt(result.packingCostJpy)}円`} />
        </div>
        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-sm font-bold text-gray-700">合計コスト</span>
          <span className="text-sm font-bold text-gray-900">▲{fmt(result.totalCostJpy)}円</span>
        </div>
      </div>

      {/* 最大仕入れ価格（目標利益率10%） */}
      <div className="bg-blue-50 rounded-lg border border-blue-100 px-4 py-3">
        <p className="text-xs text-blue-600 font-medium mb-0.5">
          この条件で仕入れる場合の最大仕入れ価格（利益率10%確保）
        </p>
        <p className="text-2xl font-bold text-blue-800 tabular-nums">
          {fmt(result.maxPurchasePriceJpy)}円
        </p>
      </div>
    </div>
  )
}