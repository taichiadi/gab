// Open Exchange Rates API クライアント
// 無料プランでは1時間ごとに更新される

const BASE_URL = 'https://openexchangerates.org/api'

export type ExchangeRates = {
  usdToJpy: number
  fetchedAt: string
}

export async function getUsdToJpy(): Promise<ExchangeRates> {
  const appId = process.env.OPEN_EXCHANGE_RATES_APP_ID
  if (!appId) {
    throw new Error('OPEN_EXCHANGE_RATES_APP_IDが設定されていません。')
  }

  const res = await fetch(`${BASE_URL}/latest.json?app_id=${appId}&symbols=JPY`, {
    // Next.jsのキャッシュ：1時間ごとに再取得
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    throw new Error(`為替レートの取得に失敗しました。ステータス: ${res.status}`)
  }

  const data = await res.json() as { rates: { JPY: number } }

  return {
    usdToJpy: data.rates.JPY,
    fetchedAt: new Date().toISOString(),
  }
}

// 利益計算ユーティリティ
export type ProfitCalculation = {
  salePriceUsd: number      // 販売価格（USD）
  purchasePriceJpy: number  // 仕入れ値（円）
  shippingCostJpy: number   // 国際送料（円）
  exchangeRate: number      // 為替レート（1USD = ?円）
}

export type ProfitResult = {
  salePriceJpy: number    // 販売価格（円換算）
  ebayFeeJpy: number      // eBay手数料（円）：販売価格の13%
  grossProfitJpy: number  // 粗利（手数料差引後、送料・仕入れ差引前）
  netProfitJpy: number    // 純利益（円）
  profitRate: number      // 利益率（0〜1）
}

export function calculateProfit(input: ProfitCalculation): ProfitResult {
  const salePriceJpy = Math.round(input.salePriceUsd * input.exchangeRate)
  // eBay手数料：最終販売価格の13%
  // 出典：eBay公式 Selling fees（2024年時点）
  const ebayFeeJpy = Math.round(salePriceJpy * 0.13)
  const grossProfitJpy = salePriceJpy - ebayFeeJpy - input.purchasePriceJpy
  const netProfitJpy = grossProfitJpy - input.shippingCostJpy
  const profitRate = salePriceJpy > 0 ? netProfitJpy / salePriceJpy : 0

  return {
    salePriceJpy,
    ebayFeeJpy,
    grossProfitJpy,
    netProfitJpy,
    profitRate,
  }
}
