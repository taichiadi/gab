import type { Item, Sale } from '@/types/database'
import type { MonthlySummary } from '@/types/dashboard'

export function calcSummary(items: Item[], sales: Sale[]): MonthlySummary {
  const ym = new Date().toISOString().slice(0, 7) // 例: "2026-05"
  const monthSales = sales.filter((s) => s.sold_at.startsWith(ym))
  return {
    totalSalesJpy: monthSales.reduce((sum, s) => sum + s.sale_price_jpy, 0),
    totalProfitJpy: monthSales.reduce((sum, s) => sum + s.profit_jpy, 0),
    listedCount: items.filter((i) => i.status === 'listed').length,
    totalInventoryJpy: items
      .filter((i) => i.status === 'draft' || i.status === 'listed')
      .reduce((sum, i) => sum + i.purchase_price, 0),
  }
}
