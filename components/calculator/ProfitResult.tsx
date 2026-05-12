'use client'

import type { CalculatorResult } from '@/types/calculator'
import { PROFIT_RATING_LABELS, PROFIT_RATING_COLORS } from '@/types/calculator'

type Props = { result: CalculatorResult }

function fmt(n: number): string {
  return n.toLocaleString('ja-JP')
}

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-600">{label}</span>
      <div className="text-right">
        <span className="text-sm font-medium text-gray-900">{value}</span>
        {sub && <span className="ml-1 text-xs text-gray-400">{sub}</span>}
      </div>
    </div>
  )
}

export function ProfitResult({ result }: Props) {
  const isProfit = result.netProfitJpy >= 0

  return (
    <div className="space-y-4">

      {/* メインKPI */}
      <div className={`rounded-xl p-4 ${isProfit ? 'bg-green-50' : 'bg-red-50'}`}>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">純利益</p>
        <p className={`text-3xl font-bold ${isProfit ? 'text-green-700' : 'text-red-700'}`}>
          {isProfit ? '+' : ''}{fmt(result.netProfitJpy)}円
        </p>
        <div className="flex gap-4 mt-2">
          <div>
            <p className="text-xs text-gray-500">利益率</p>
            <p className="text-lg font-semibold text-gray-800">
              {(result.profitRate * 100).toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">時給換算</p>
            <p className="text-lg font-semibold text-gray-800">
              {result.hourlyWage > 0 ? `${fmt(result.hourlyWage)}円/h` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* 利益率判定 */}
      <div className="rounded-lg border px-4 py-3">
        <p className="text-xs text-gray-500 mb-0.5">判定</p>
        <p className={`text-sm font-semibold ${PROFIT_RATING_COLORS[result.profitRating]}`}>
          {PROFIT_RATING_LABELS[result.profitRating]}
        </p>
      </div>

      {/* コスト内訳 */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">コスト内訳</p>
        <div className="bg-gray-50 rounded-lg px-4 py-2">
          <Row label="販売価格（円換算）" value={`${fmt(result.salePriceJpy)}円`} />
          <Row
            label="仕入れ価格（税込）"
            value={`▲${fmt(result.purchasePriceWithTaxJpy)}円`}
            sub={`消費税 ${fmt(result.consumptionTaxJpy)}円含む`}
          />
          <Row label="eBay手数料" value={`▲${fmt(result.ebayFeeJpy)}円`} />
          <Row label="PayPal/Payoneer手数料（3.5%）" value={`▲${fmt(result.paymentFeeJpy)}円`} />
          <Row label="国際送料" value={`▲${fmt(result.shippingCostJpy)}円`} />
          <Row label="梱包資材費" value={`▲${fmt(result.packingCostJpy)}円`} />
        </div>
        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-sm font-bold text-gray-700">合計コスト</span>
          <span className="text-sm font-bold text-gray-900">▲{fmt(result.totalCostJpy)}円</span>
        </div>
      </div>

    </div>
  )
}
