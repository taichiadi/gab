import { describe, it, expect } from 'vitest'
import { calcProfit } from './calcProfit'
import type { CalcProfitInput } from './calcProfit'

// salePriceJpy=30000, ebayFee=2400, payFee=1050, totalCost=15650, net=14350
const BASE: CalcProfitInput = {
  purchasePriceJpy: 10000,
  salePriceUsd: 200,
  exchangeRate: 150,
  category: 'other',
  shippingCostJpy: 2000,
  packingCostJpy: 200,
  workMinutes: 30,
}

describe('calcProfit – 基本計算', () => {
  it('各金額が正しく計算される', () => {
    const r = calcProfit(BASE)
    expect(r.salePriceJpy).toBe(30000)
    expect(r.ebayFeeJpy).toBe(2400)
    expect(r.paymentFeeJpy).toBe(1050)
    expect(r.totalCostJpy).toBe(15650)
    expect(r.netProfitJpy).toBe(14350)
  })

  it('仕入れ価格が結果に含まれる', () => {
    expect(calcProfit(BASE).purchasePriceJpy).toBe(10000)
  })
})

describe('calcProfit – 利益率判定', () => {
  it('利益率15%以上 → good', () => {
    // profitRate ≈ 47.8%
    expect(calcProfit(BASE).rating).toBe('good')
  })

  it('利益率8〜15% → normal', () => {
    // 仕入れ21350 → net=3000, rate=10%
    const r = calcProfit({ ...BASE, purchasePriceJpy: 21350, workMinutes: 0 })
    expect(r.profitRate).toBeCloseTo(0.10, 2)
    expect(r.rating).toBe('normal')
  })

  it('利益率8%未満（黒字） → caution', () => {
    // 仕入れ23150 → net=1200, rate=4%
    const r = calcProfit({ ...BASE, purchasePriceJpy: 23150, workMinutes: 0 })
    expect(r.profitRate).toBeCloseTo(0.04, 2)
    expect(r.rating).toBe('caution')
  })

  it('純利益がマイナス → loss', () => {
    // 仕入れ30000 → totalCost=35650 > salePriceJpy=30000
    const r = calcProfit({ ...BASE, purchasePriceJpy: 30000 })
    expect(r.netProfitJpy).toBeLessThan(0)
    expect(r.rating).toBe('loss')
  })
})

describe('calcProfit – 時給換算', () => {
  it('30分で純利益14350円 → 時給28700円', () => {
    expect(calcProfit(BASE).hourlyWageJpy).toBe(28700)
  })

  it('workMinutes=0 → hourlyWageJpy=null', () => {
    expect(calcProfit({ ...BASE, workMinutes: 0 }).hourlyWageJpy).toBeNull()
  })
})

describe('calcProfit – カテゴリ別eBay手数料', () => {
  it('時計: 6.5%', () => {
    // 30000 * 0.065 = 1950
    expect(calcProfit({ ...BASE, category: 'watch' }).ebayFeeJpy).toBe(1950)
  })

  it('万年筆: 8%', () => {
    expect(calcProfit({ ...BASE, category: 'fountain_pen' }).ebayFeeJpy).toBe(2400)
  })
})

describe('calcProfit – 最大仕入れ価格（目標利益率10%）', () => {
  it('salePriceJpy=30000 のとき 21350円', () => {
    // 30000*0.9 - 2400 - 1050 - 2000 - 200 = 21350
    const r = calcProfit({ ...BASE, workMinutes: 0 })
    expect(r.maxPurchasePriceJpy).toBe(21350)
  })

  it('販売価格0のとき 0を返す', () => {
    expect(calcProfit({ ...BASE, salePriceUsd: 0 }).maxPurchasePriceJpy).toBe(0)
  })
})