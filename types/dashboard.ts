// ダッシュボードの型定義
import type { Item } from './database'

export type ItemStatus = Item['status']

export const STATUS_COLUMNS: ItemStatus[] = ['draft', 'listed', 'sold', 'unsold']

export const STATUS_LABELS: Record<ItemStatus, string> = {
  draft: '未出品',
  listed: '出品中',
  sold: '売却済み',
  unsold: '返品',
}

export const STATUS_COLORS: Record<ItemStatus, { bg: string; border: string; badge: string }> = {
  draft:  { bg: 'bg-gray-50',   border: 'border-gray-200',  badge: 'bg-gray-200 text-gray-700' },
  listed: { bg: 'bg-blue-50',   border: 'border-blue-200',  badge: 'bg-blue-200 text-blue-800' },
  sold:   { bg: 'bg-green-50',  border: 'border-green-200', badge: 'bg-green-200 text-green-800' },
  unsold: { bg: 'bg-red-50',    border: 'border-red-200',   badge: 'bg-red-200 text-red-700' },
}

// 商品登録フォームの入力
export type AddItemInput = {
  name: string
  category: string
  purchasePriceJpy: number
  condition: Item['condition']
  notes: string
}

// 売上記録フォームの入力
export type SaleInput = {
  salePriceUsd: number
  shippingCostJpy: number
  exchangeRate: number
  soldAt: string
  platform: string
}

// 売上の純利益計算結果（売上記録時に使う）
export type SaleCalcResult = {
  salePriceJpy: number
  ebayFeeJpy: number
  paymentFeeJpy: number
  purchaseWithTaxJpy: number
  netProfitJpy: number
}

// 月次サマリー
export type MonthlySummary = {
  totalSalesJpy: number
  totalProfitJpy: number
  listedCount: number
  totalInventoryJpy: number // 仕入れ総額（draft+listed）
}
