import type { Category } from '@/types/listing'
import { EBAY_FEE_RATES } from './ebayFees'

export type CalcProfitInput = {
  purchasePriceJpy: number
  salePriceUsd: number
  exchangeRate: number
  category: Category
  shippingCostJpy: number
  packingCostJpy: number
  workMinutes: number
}

export type ProfitRating = 'good' | 'normal' | 'caution' | 'loss'

export type CalcProfitResult = {
  salePriceJpy: number
  purchasePriceJpy: number
  ebayFeeJpy: number
  paymentFeeJpy: number
  shippingCostJpy: number
  packingCostJpy: number
  totalCostJpy: number
  netProfitJpy: number
  profitRate: number
  hourlyWageJpy: number | null
  maxPurchasePriceJpy: number
  rating: ProfitRating
}

export function calcProfit(input: CalcProfitInput): CalcProfitResult {
  const salePriceJpy = Math.round(input.salePriceUsd * input.exchangeRate)
  const ebayFeeJpy = Math.round(salePriceJpy * EBAY_FEE_RATES[input.category])
  const paymentFeeJpy = Math.round(salePriceJpy * 0.035)

  const totalCostJpy =
    input.purchasePriceJpy + ebayFeeJpy + paymentFeeJpy + input.shippingCostJpy + input.packingCostJpy

  const netProfitJpy = salePriceJpy - totalCostJpy
  const profitRate = salePriceJpy > 0 ? netProfitJpy / salePriceJpy : 0

  const hourlyWageJpy =
    input.workMinutes > 0
      ? Math.round(netProfitJpy / (input.workMinutes / 60))
      : null

  // 目標利益率10%を確保できる仕入れ上限
  // 純利益 = 販売価格×0.90 - eBay手数料 - 決済手数料 - 送料 - 梱包費
  const maxPurchasePriceJpy = Math.max(
    0,
    Math.floor(
      salePriceJpy * 0.9 - ebayFeeJpy - paymentFeeJpy - input.shippingCostJpy - input.packingCostJpy
    )
  )

  let rating: ProfitRating
  if (netProfitJpy < 0)        rating = 'loss'
  else if (profitRate >= 0.15) rating = 'good'
  else if (profitRate >= 0.08) rating = 'normal'
  else                         rating = 'caution'

  return {
    salePriceJpy,
    purchasePriceJpy: input.purchasePriceJpy,
    ebayFeeJpy,
    paymentFeeJpy,
    shippingCostJpy: input.shippingCostJpy,
    packingCostJpy: input.packingCostJpy,
    totalCostJpy,
    netProfitJpy,
    profitRate,
    hourlyWageJpy,
    maxPurchasePriceJpy,
    rating,
  }
}