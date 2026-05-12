// 利益計算シミュレーターの型定義

import type { Category } from './listing'

// eBay手数料率（カテゴリ別）
// 出典：eBay公式 Selling fees（2024年時点）
export const EBAY_FEE_RATE: Record<Category, number> = {
  camera: 0.08,        // カメラ：8%
  watch: 0.065,        // 時計：6.5%
  fountain_pen: 0.08,  // 万年筆：8%
  other: 0.08,         // その他：8%（デフォルト）
}

export type ShippingCarrier = 'ems' | 'fedex' | 'dhl'

export const CARRIER_LABELS: Record<ShippingCarrier, string> = {
  ems: 'EMS（日本郵便）',
  fedex: 'FedEx',
  dhl: 'DHL',
}

export type DestinationRegion = 'us' | 'eu' | 'au' | 'uk' | 'asia'

export const REGION_LABELS: Record<DestinationRegion, string> = {
  us: 'アメリカ (US)',
  eu: 'ヨーロッパ (EU)',
  au: 'オーストラリア (AU)',
  uk: 'イギリス (UK)',
  asia: 'アジア',
}

// シミュレーターへのユーザー入力
export type CalculatorInput = {
  category: Category
  purchasePriceJpy: number   // 仕入れ価格（円・税抜）
  salePriceUsd: number       // eBay販売価格（USD）
  weightG: number            // 重量（グラム）
  carrier: ShippingCarrier
  destination: DestinationRegion
  packingCostJpy: number     // 梱包資材費（円）
  workHours: number          // 想定作業時間（時間）
  exchangeRate: number       // 為替レート（1USD = ?円）
}

// 計算結果の内訳
export type CalculatorResult = {
  // 収入
  salePriceJpy: number         // 販売価格（円換算）

  // コスト（すべて円）
  purchasePriceWithTaxJpy: number  // 仕入れ価格（税込10%）
  consumptionTaxJpy: number        // 消費税額
  ebayFeeJpy: number               // eBay手数料
  paymentFeeJpy: number            // PayPal/Payoneer手数料（3.5%）
  shippingCostJpy: number          // 国際送料
  packingCostJpy: number           // 梱包資材費
  totalCostJpy: number             // 合計コスト

  // 利益
  netProfitJpy: number             // 純利益（円）
  profitRate: number               // 利益率（0〜1）
  hourlyWage: number               // 時給換算（円/時間）

  // 判定
  profitRating: 'high' | 'normal' | 'low'
}

// 利益率の判定基準
export function getProfitRating(profitRate: number): CalculatorResult['profitRating'] {
  if (profitRate >= 0.30) return 'high'
  if (profitRate >= 0.15) return 'normal'
  return 'low'
}

export const PROFIT_RATING_LABELS: Record<CalculatorResult['profitRating'], string> = {
  high: '高い（目標水準達成）',
  normal: '普通（継続検討の余地あり）',
  low: '低い（仕入れ値または販売価格を見直してください）',
}

export const PROFIT_RATING_COLORS: Record<CalculatorResult['profitRating'], string> = {
  high: 'text-green-600',
  normal: 'text-yellow-600',
  low: 'text-red-600',
}
