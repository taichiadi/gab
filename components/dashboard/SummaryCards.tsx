'use client'

import type { MonthlySummary } from '@/types/dashboard'

type Props = { summary: MonthlySummary }

function Card({
  label, value, sub, color,
}: {
  label: string
  value: string
  sub?: string
  color: string
}) {
  return (
    <div className="bg-white rounded-xl border p-4 shadow-sm">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function fmt(n: number) {
  return n.toLocaleString('ja-JP')
}

export function SummaryCards({ summary }: Props) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <Card
        label="今月の売上"
        value={`¥${fmt(summary.totalSalesJpy)}`}
        color="text-blue-700"
      />
      <Card
        label="今月の純利益"
        value={`¥${fmt(summary.totalProfitJpy)}`}
        sub={summary.totalSalesJpy > 0
          ? `利益率 ${((summary.totalProfitJpy / summary.totalSalesJpy) * 100).toFixed(1)}%`
          : undefined}
        color={summary.totalProfitJpy >= 0 ? 'text-green-700' : 'text-red-600'}
      />
      <Card
        label="出品中"
        value={`${summary.listedCount}点`}
        color="text-gray-800"
      />
      <Card
        label="在庫仕入れ総額"
        value={`¥${fmt(summary.totalInventoryJpy)}`}
        sub="キャッシュフロー把握用"
        color="text-orange-700"
      />
    </div>
  )
}
