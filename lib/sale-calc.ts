// 売上記録時の利益計算（ダッシュボード用）
// シミュレーターのprofit.tsを売上記録用にシンプル化したもの

import { EBAY_FEE_RATE } from '@/types/calculator'
import type { Category } from '@/types/listing'
import type { SaleCalcResult } from '@/types/dashboard'

type SaleCalcInput = {
  category: string          // items.category
  purchasePriceJpy: number  // items.purchase_price
  salePriceUsd: number
  shippingCostJpy: number
  exchangeRate: number
}

export function calcSaleProfit(input: SaleCalcInput): SaleCalcResult {
  const cat = input.category as Category
  const feeRate = EBAY_FEE_RATE[cat] ?? 0.08

  const salePriceJpy = Math.round(input.salePriceUsd * input.exchangeRate)
  const ebayFeeJpy = Math.round(salePriceJpy * feeRate)
  const paymentFeeJpy = Math.round((salePriceJpy - ebayFeeJpy) * 0.035)
  const purchaseWithTaxJpy = Math.round(input.purchasePriceJpy * 1.1)

  const netProfitJpy =
    salePriceJpy - ebayFeeJpy - paymentFeeJpy - input.shippingCostJpy - purchaseWithTaxJpy

  return { salePriceJpy, ebayFeeJpy, paymentFeeJpy, purchaseWithTaxJpy, netProfitJpy }
}
