'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { CalculatorResult } from '@/types/calculator'

type Props = { result: CalculatorResult }

// グラフの各セグメントの色
const SLICE_COLORS = {
  profit:   '#22c55e', // green-500
  purchase: '#3b82f6', // blue-500
  ebayFee:  '#f59e0b', // amber-500
  payment:  '#f97316', // orange-500
  shipping: '#8b5cf6', // violet-500
  packing:  '#ec4899', // pink-500
}

function fmt(n: number) {
  return `${n.toLocaleString('ja-JP')}円`
}

type PieEntry = { name: string; value: number; color: string }

// カスタムツールチップ
function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: PieEntry }[] }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow px-3 py-2 text-sm">
      <p className="font-medium text-gray-800">{d.name}</p>
      <p className="text-gray-600">{fmt(d.value)}</p>
    </div>
  )
}

export function ProfitChart({ result }: Props) {
  // 赤字の場合は円グラフを表示しない
  if (result.netProfitJpy < 0) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
        赤字のため内訳グラフを表示できません
      </div>
    )
  }

  const data: PieEntry[] = [
    { name: '純利益',              value: result.netProfitJpy,            color: SLICE_COLORS.profit },
    { name: '仕入れ（税込）',      value: result.purchasePriceWithTaxJpy, color: SLICE_COLORS.purchase },
    { name: 'eBay手数料',          value: result.ebayFeeJpy,              color: SLICE_COLORS.ebayFee },
    { name: 'PayPal/Payoneer',     value: result.paymentFeeJpy,           color: SLICE_COLORS.payment },
    { name: '国際送料',            value: result.shippingCostJpy,         color: SLICE_COLORS.shipping },
    { name: '梱包',                value: result.packingCostJpy,          color: SLICE_COLORS.packing },
  ].filter((d) => d.value > 0)

  return (
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">利益の内訳</p>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-gray-700">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
