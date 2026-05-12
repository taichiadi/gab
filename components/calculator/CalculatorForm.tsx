'use client'

import { SliderInput } from './SliderInput'
import type { CalculatorInput, ShippingCarrier, DestinationRegion } from '@/types/calculator'
import { CARRIER_LABELS, REGION_LABELS } from '@/types/calculator'
import type { Category } from '@/types/listing'
import { CATEGORY_LABELS } from '@/types/listing'

type Props = {
  value: CalculatorInput
  onChange: (v: CalculatorInput) => void
  exchangeRate: number
  isLoadingRate: boolean
}

const CATEGORIES: Category[] = ['fountain_pen', 'camera', 'watch', 'other']
const CARRIERS: ShippingCarrier[] = ['ems', 'fedex', 'dhl']
const REGIONS: DestinationRegion[] = ['us', 'eu', 'uk', 'au', 'asia']

function set<K extends keyof CalculatorInput>(
  prev: CalculatorInput,
  key: K,
  val: CalculatorInput[K]
): CalculatorInput {
  return { ...prev, [key]: val }
}

export function CalculatorForm({ value, onChange, exchangeRate, isLoadingRate }: Props) {
  return (
    <div className="space-y-6">

      {/* 商品カテゴリ */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">商品カテゴリ</p>
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChange(set(value, 'category', cat))}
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

      {/* 仕入れ価格 */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">仕入れ・販売価格</p>
        <div className="space-y-4">
          <SliderInput
            label="仕入れ価格（税抜）"
            value={value.purchasePriceJpy}
            min={0} max={500000} step={500}
            unit="円"
            onChange={(v) => onChange(set(value, 'purchasePriceJpy', v))}
            hint="消費税10%は自動で加算されます"
          />
          <SliderInput
            label="eBay販売価格"
            value={value.salePriceUsd}
            min={0} max={5000} step={5}
            unit="USD"
            onChange={(v) => onChange(set(value, 'salePriceUsd', v))}
            hint={isLoadingRate
              ? 'レート取得中...'
              : `現在レート: 1USD = ${exchangeRate.toFixed(1)}円`
            }
          />
        </div>
      </div>

      {/* 配送設定 */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">配送設定</p>
        <div className="space-y-3">
          <SliderInput
            label="商品重量"
            value={value.weightG}
            min={50} max={5000} step={50}
            unit="g"
            onChange={(v) => onChange(set(value, 'weightG', v))}
          />

          {/* 配送業者 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">配送業者</label>
            <div className="flex gap-2">
              {CARRIERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => onChange(set(value, 'carrier', c))}
                  className={`flex-1 py-1.5 rounded-lg border text-sm transition-colors ${
                    value.carrier === c
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {CARRIER_LABELS[c].split('（')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* 配送先 */}
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1.5">配送先</label>
            <div className="flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChange(set(value, 'destination', r))}
                  className={`py-1 px-3 rounded-full border text-xs font-medium transition-colors ${
                    value.destination === r
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {REGION_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* その他コスト */}
      <div>
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">その他コスト・時間</p>
        <div className="space-y-4">
          <SliderInput
            label="梱包資材費"
            value={value.packingCostJpy}
            min={100} max={1000} step={50}
            unit="円"
            onChange={(v) => onChange(set(value, 'packingCostJpy', v))}
          />
          <SliderInput
            label="想定作業時間"
            value={value.workHours}
            min={0.5} max={10} step={0.5}
            unit="時間"
            onChange={(v) => onChange(set(value, 'workHours', v))}
            hint="仕入れ〜梱包・出品・発送までの合計"
          />
        </div>
      </div>

    </div>
  )
}
