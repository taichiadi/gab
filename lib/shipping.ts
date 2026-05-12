// 国際送料テーブル（概算）
// 出典：日本郵便EMS料金表、FedEx/DHL公開料金（2024年時点）
// 実際の送料は重量・サイズ・配送先によって変わるため、必ず本番前に最新料金で確認すること

import type { ShippingCarrier, DestinationRegion } from '@/types/calculator'

// 重量帯（グラム）と料金（円）のペア
type WeightTier = { maxG: number; priceJpy: number }

// EMS料金テーブル（実重量ベース）
const EMS_RATES: Record<DestinationRegion, WeightTier[]> = {
  us: [
    { maxG: 250,  priceJpy: 1_700 },
    { maxG: 500,  priceJpy: 2_100 },
    { maxG: 1000, priceJpy: 3_100 },
    { maxG: 2000, priceJpy: 4_100 },
    { maxG: 3000, priceJpy: 5_100 },
    { maxG: 5000, priceJpy: 7_100 },
  ],
  eu: [
    { maxG: 250,  priceJpy: 1_900 },
    { maxG: 500,  priceJpy: 2_400 },
    { maxG: 1000, priceJpy: 3_600 },
    { maxG: 2000, priceJpy: 4_800 },
    { maxG: 3000, priceJpy: 6_000 },
    { maxG: 5000, priceJpy: 8_400 },
  ],
  uk: [
    { maxG: 250,  priceJpy: 1_900 },
    { maxG: 500,  priceJpy: 2_400 },
    { maxG: 1000, priceJpy: 3_600 },
    { maxG: 2000, priceJpy: 4_800 },
    { maxG: 3000, priceJpy: 6_000 },
    { maxG: 5000, priceJpy: 8_400 },
  ],
  au: [
    { maxG: 250,  priceJpy: 1_900 },
    { maxG: 500,  priceJpy: 2_400 },
    { maxG: 1000, priceJpy: 3_600 },
    { maxG: 2000, priceJpy: 4_800 },
    { maxG: 3000, priceJpy: 6_000 },
    { maxG: 5000, priceJpy: 8_200 },
  ],
  asia: [
    { maxG: 250,  priceJpy: 1_500 },
    { maxG: 500,  priceJpy: 1_900 },
    { maxG: 1000, priceJpy: 2_800 },
    { maxG: 2000, priceJpy: 3_700 },
    { maxG: 3000, priceJpy: 4_600 },
    { maxG: 5000, priceJpy: 6_400 },
  ],
}

// FedEx料金テーブル（概算：International Priority）
const FEDEX_RATES: Record<DestinationRegion, WeightTier[]> = {
  us: [
    { maxG: 500,  priceJpy: 4_500 },
    { maxG: 1000, priceJpy: 6_000 },
    { maxG: 2000, priceJpy: 8_500 },
    { maxG: 3000, priceJpy: 11_000 },
    { maxG: 5000, priceJpy: 15_000 },
  ],
  eu: [
    { maxG: 500,  priceJpy: 5_000 },
    { maxG: 1000, priceJpy: 7_000 },
    { maxG: 2000, priceJpy: 10_000 },
    { maxG: 3000, priceJpy: 13_000 },
    { maxG: 5000, priceJpy: 18_000 },
  ],
  uk: [
    { maxG: 500,  priceJpy: 5_000 },
    { maxG: 1000, priceJpy: 7_000 },
    { maxG: 2000, priceJpy: 10_000 },
    { maxG: 3000, priceJpy: 13_000 },
    { maxG: 5000, priceJpy: 18_000 },
  ],
  au: [
    { maxG: 500,  priceJpy: 4_800 },
    { maxG: 1000, priceJpy: 6_500 },
    { maxG: 2000, priceJpy: 9_500 },
    { maxG: 3000, priceJpy: 12_500 },
    { maxG: 5000, priceJpy: 17_000 },
  ],
  asia: [
    { maxG: 500,  priceJpy: 3_500 },
    { maxG: 1000, priceJpy: 5_000 },
    { maxG: 2000, priceJpy: 7_500 },
    { maxG: 3000, priceJpy: 10_000 },
    { maxG: 5000, priceJpy: 14_000 },
  ],
}

// DHL料金テーブル（概算：DHL Express Worldwide）
const DHL_RATES: Record<DestinationRegion, WeightTier[]> = {
  us: [
    { maxG: 500,  priceJpy: 4_200 },
    { maxG: 1000, priceJpy: 5_800 },
    { maxG: 2000, priceJpy: 8_200 },
    { maxG: 3000, priceJpy: 10_500 },
    { maxG: 5000, priceJpy: 14_500 },
  ],
  eu: [
    { maxG: 500,  priceJpy: 4_800 },
    { maxG: 1000, priceJpy: 6_500 },
    { maxG: 2000, priceJpy: 9_500 },
    { maxG: 3000, priceJpy: 12_500 },
    { maxG: 5000, priceJpy: 17_500 },
  ],
  uk: [
    { maxG: 500,  priceJpy: 4_800 },
    { maxG: 1000, priceJpy: 6_500 },
    { maxG: 2000, priceJpy: 9_500 },
    { maxG: 3000, priceJpy: 12_500 },
    { maxG: 5000, priceJpy: 17_500 },
  ],
  au: [
    { maxG: 500,  priceJpy: 4_500 },
    { maxG: 1000, priceJpy: 6_200 },
    { maxG: 2000, priceJpy: 9_000 },
    { maxG: 3000, priceJpy: 12_000 },
    { maxG: 5000, priceJpy: 16_500 },
  ],
  asia: [
    { maxG: 500,  priceJpy: 3_200 },
    { maxG: 1000, priceJpy: 4_800 },
    { maxG: 2000, priceJpy: 7_200 },
    { maxG: 3000, priceJpy: 9_500 },
    { maxG: 5000, priceJpy: 13_000 },
  ],
}

const RATE_TABLE: Record<ShippingCarrier, Record<DestinationRegion, WeightTier[]>> = {
  ems: EMS_RATES,
  fedex: FEDEX_RATES,
  dhl: DHL_RATES,
}

export function calcShippingCost(
  carrier: ShippingCarrier,
  destination: DestinationRegion,
  weightG: number
): number {
  const tiers = RATE_TABLE[carrier][destination]
  const tier = tiers.find((t) => weightG <= t.maxG)
  // 5kgを超える場合は最大帯の料金を返す
  return tier ? tier.priceJpy : tiers[tiers.length - 1].priceJpy
}
