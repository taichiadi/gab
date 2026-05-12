'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { CalcProfitResult } from '@/lib/calcProfit'

type Props = { result: CalcProfitResult }

const COLORS = {
  profit:   '#22c55e',
  purchase: '#3b82f6',
  ebayFee:  '#f59e0b',
  payment:  '#f97316',
  shipping: '#8b5cf6',
  packing:  '#ec4899',
}

function fmt(n: number) {
  return `${n.toLocaleString('ja-JP')}円`
}

type Slice = { name: string; value: number; color: string }

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: Slice }[] }) {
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
  if (result.netProfitJpy < 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        赤字のため内訳グラフを表示できません
      </div>
    )
  }

  const data: Slice[] = [
    { name: '純利益',    value: result.netProfitJpy,      color: COLORS.profit },
    { name: '仕入れ',   value: result.purchasePriceJpy,  color: COLORS.purchase },
    { name: 'eBay手数料', value: result.ebayFeeJpy,       color: COLORS.ebayFee },
    { name: '決済手数料', value: result.paymentFeeJpy,    color: COLORS.payment },
    { name: '送料',      value: result.shippingCostJpy,   color: COLORS.shipping },
    { name: '梱包費',    value: result.packingCostJpy,    color: COLORS.packing },
  ].filter((d) => d.value > 0)

  return (
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">コストの内訳（円グラフ）</p>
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
          <Legend formatter={(v) => <span className="text-xs text-gray-700">{v}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}