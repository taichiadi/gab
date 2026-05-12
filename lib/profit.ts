// 利益計算ロジック（シミュレーター用）
import type { CalculatorInput, CalculatorResult } from '@/types/calculator'
import { EBAY_FEE_RATE, getProfitRating } from '@/types/calculator'
import { calcShippingCost } from './shipping'

export function calculateProfit(input: CalculatorInput): CalculatorResult {
  // 1. 販売価格を円換算
  const salePriceJpy = Math.round(input.salePriceUsd * input.exchangeRate)

  // 2. 仕入れコスト（消費税10%を加算）
  const consumptionTaxJpy = Math.round(input.purchasePriceJpy * 0.10)
  const purchasePriceWithTaxJpy = input.purchasePriceJpy + consumptionTaxJpy

  // 3. eBay手数料（カテゴリ別料金 × 販売価格）
  const ebayFeeJpy = Math.round(salePriceJpy * EBAY_FEE_RATE[input.category])

  // 4. PayPal/Payoneer手数料（eBay手数料控除後の受取金額に対して3.5%）
  const netAfterEbay = salePriceJpy - ebayFeeJpy
  const paymentFeeJpy = Math.round(netAfterEbay * 0.035)

  // 5. 国際送料
  const shippingCostJpy = calcShippingCost(input.carrier, input.destination, input.weightG)

  // 6. 合計コスト
  const totalCostJpy =
    purchasePriceWithTaxJpy +
    ebayFeeJpy +
    paymentFeeJpy +
    shippingCostJpy +
    input.packingCostJpy

  // 7. 純利益
  const netProfitJpy = salePriceJpy - totalCostJpy

  // 8. 利益率（純利益 ÷ 販売価格）
  const profitRate = salePriceJpy > 0 ? netProfitJpy / salePriceJpy : 0

  // 9. 時給換算
  const hourlyWage =
    input.workHours > 0 ? Math.round(netProfitJpy / input.workHours) : 0

  return {
    salePriceJpy,
    purchasePriceWithTaxJpy,
    consumptionTaxJpy,
    ebayFeeJpy,
    paymentFeeJpy,
    shippingCostJpy,
    packingCostJpy: input.packingCostJpy,
    totalCostJpy,
    netProfitJpy,
    profitRate,
    hourlyWage,
    profitRating: getProfitRating(profitRate),
  }
}
