import type { Category } from '@/types/listing'

// 出典：eBay公式 Selling fees（2024年時点）
export const EBAY_FEE_RATES: Record<Category, number> = {
  fountain_pen: 0.08,
  camera: 0.08,
  watch: 0.065,
  other: 0.08,
}

export const EBAY_FEE_LABELS: Record<Category, string> = {
  fountain_pen: '8%',
  camera: '8%',
  watch: '6.5%',
  other: '8%',
}