export type ShippingPlanId = 'ems_s' | 'ems_m' | 'ems_l' | 'fedex_s' | 'fedex_m' | 'custom'

export type ShippingPlan = {
  id: ShippingPlanId
  label: string
  priceJpy: number | null
}

export const SHIPPING_PLANS: ShippingPlan[] = [
  { id: 'ems_s',   label: 'EMS小型（500g以下）— ¥1,400',   priceJpy: 1400 },
  { id: 'ems_m',   label: 'EMS中型（1kg以下）— ¥2,000',    priceJpy: 2000 },
  { id: 'ems_l',   label: 'EMS大型（2kg以下）— ¥3,500',    priceJpy: 3500 },
  { id: 'fedex_s', label: 'FedEx小型 — ¥1,800',             priceJpy: 1800 },
  { id: 'fedex_m', label: 'FedEx中型 — ¥2,800',             priceJpy: 2800 },
  { id: 'custom',  label: '手入力（金額を直接入力）',        priceJpy: null },
]

export function resolveShippingCost(planId: ShippingPlanId, customJpy: number): number {
  const plan = SHIPPING_PLANS.find((p) => p.id === planId)
  if (!plan || plan.priceJpy === null) return Math.max(0, customJpy)
  return plan.priceJpy
}