'use client'

import type { Category } from '@/types/listing'
import { CATEGORY_LABELS } from '@/types/listing'
import { SHIPPING_PLANS } from '@/lib/shippingPlans'
import type { ShippingPlanId } from '@/lib/shippingPlans'

export type FormValues = {
  purchasePriceStr: string
  salePriceStr: string
  category: Category
  shippingPlanId: ShippingPlanId
  customShippingStr: string
  packingCostStr: string
  workMinutesStr: string
  exchangeRateStr: string
}

export type FormValidity = {
  purchasePrice: boolean
  salePrice: boolean
  packingCost: boolean
  workMinutes: boolean
  exchangeRate: boolean
  customShipping: boolean
}

export type RateStatus = 'loading' | 'ok' | 'fallback' | 'error'

type Props = {
  value: FormValues
  onChange: (v: FormValues) => void
  validity: FormValidity
  rateStatus: RateStatus
}

const CATEGORIES: Category[] = ['fountain_pen', 'camera', 'watch', 'other']

function patch<K extends keyof FormValues>(prev: FormValues, key: K, val: FormValues[K]): FormValues {
  return { ...prev, [key]: val }
}

type NumInputProps = {
  label?: string
  value: string
  onChange: (s: string) => void
  invalid: boolean
  unit?: string
  hint?: string
}

function NumInput({ label, value, onChange, invalid, unit, hint }: NumInputProps) {
  return (
    <div>
      {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          value={value}
          min={0}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 ${
            invalid
              ? 'border-red-400 bg-red-50 focus:ring-red-400'
              : 'border-gray-300 focus:ring-blue-500'
          }`}
        />
        {unit && <span className="text-xs text-gray-500 shrink-0">{unit}</span>}
      </div>
      {invalid && <p className="mt-0.5 text-xs text-red-500">0以上の数値を入力してください</p>}
      {hint && !invalid && <p className="mt-0.5 text-xs text-gray-400">{hint}</p>}
    </div>
  )
}

const RATE_HINT: Record<RateStatus, string> = {
  loading: 'レート取得中...',
  ok:      'APIから自動取得しました（手動上書き可）',
  fallback: '前回保存値を使用しています（手動上書き可）',
  error:   '自動取得に失敗しました。手動で入力してください',
}

export function CalculatorForm({ value, onChange, validity, rateStatus }: Props) {
  const isCustom = value.shippingPlanId === 'custom'

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">価格</p>
        <NumInput
          label="仕入れ価格"
          value={value.purchasePriceStr}
          onChange={(s) => onChange(patch(value, 'purchasePriceStr', s))}
          invalid={!validity.purchasePrice}
          unit="円"
        />
        <NumInput
          label="eBay販売価格"
          value={value.salePriceStr}
          onChange={(s) => onChange(patch(value, 'salePriceStr', s))}
          invalid={!validity.salePrice}
          unit="USD"
        />
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">カテゴリ</p>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChange(patch(value, 'category', cat))}
              className={`py-1.5 px-3 rounded-lg border text-sm font-medium transition-colors ${
                value.category === cat
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
              }`}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">送料プラン</p>
        <select
          value={value.shippingPlanId}
          onChange={(e) => onChange(patch(value, 'shippingPlanId', e.target.value as ShippingPlanId))}
          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          {SHIPPING_PLANS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        {isCustom && (
          <div className="mt-2">
            <NumInput
              label="送料（手入力）"
              value={value.customShippingStr}
              onChange={(s) => onChange(patch(value, 'customShippingStr', s))}
              invalid={!validity.customShipping}
              unit="円"
            />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">その他コスト・時間</p>
        <NumInput
          label="梱包費"
          value={value.packingCostStr}
          onChange={(s) => onChange(patch(value, 'packingCostStr', s))}
          invalid={!validity.packingCost}
          unit="円"
        />
        <NumInput
          label="作業時間"
          value={value.workMinutesStr}
          onChange={(s) => onChange(patch(value, 'workMinutesStr', s))}
          invalid={!validity.workMinutes}
          unit="分"
          hint="仕入れ〜発送の合計。時給換算に使用します。0の場合は表示しません。"
        />
      </div>

      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">為替レート</p>
        <NumInput
          value={value.exchangeRateStr}
          onChange={(s) => onChange(patch(value, 'exchangeRateStr', s))}
          invalid={!validity.exchangeRate}
          unit="JPY/USD"
          hint={RATE_HINT[rateStatus]}
        />
      </div>
    </div>
  )
}