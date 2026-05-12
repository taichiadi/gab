'use client'

import { useState, useEffect, useMemo } from 'react'
import { CalculatorForm } from '@/components/calculator/CalculatorForm'
import { ProfitResult } from '@/components/calculator/ProfitResult'
import { ProfitChart } from '@/components/calculator/ProfitChart'
import { calcProfit } from '@/lib/calcProfit'
import { resolveShippingCost } from '@/lib/shippingPlans'
import type { FormValues, FormValidity, RateStatus } from '@/components/calculator/CalculatorForm'

const RATE_LS_KEY = 'gab_usd_jpy'

const DEFAULT_FORM: FormValues = {
  purchasePriceStr: '10000',
  salePriceStr: '100',
  category: 'other',
  shippingPlanId: 'ems_s',
  customShippingStr: '2000',
  packingCostStr: '200',
  workMinutesStr: '30',
  exchangeRateStr: '150',
}

function parseNonNeg(s: string): number {
  const n = parseFloat(s)
  return isNaN(n) || n < 0 ? 0 : n
}

function isFieldInvalid(s: string): boolean {
  if (s.trim() === '') return false
  const n = parseFloat(s)
  return isNaN(n) || n < 0
}

export default function CalculatorPage() {
  const [form, setForm] = useState<FormValues>(DEFAULT_FORM)
  const [rateStatus, setRateStatus] = useState<RateStatus>('loading')
  const [rateFetchedAt, setRateFetchedAt] = useState('')

  useEffect(() => {
    function tryFallback() {
      try {
        const raw = localStorage.getItem(RATE_LS_KEY)
        if (raw) {
          const { rate } = JSON.parse(raw) as { rate: number }
          if (rate > 0) {
            setRateStatus('fallback')
            setForm((prev) => ({ ...prev, exchangeRateStr: rate.toFixed(2) }))
            return
          }
        }
      } catch {}
      setRateStatus('error')
    }

    fetch('/api/exchange-rate')
      .then((r) => r.json() as Promise<{ usdToJpy?: number; fetchedAt?: string; error?: string }>)
      .then((data) => {
        if (data.usdToJpy && data.usdToJpy > 0) {
          setRateStatus('ok')
          setRateFetchedAt(data.fetchedAt ?? '')
          setForm((prev) => ({ ...prev, exchangeRateStr: data.usdToJpy!.toFixed(2) }))
          try {
            localStorage.setItem(RATE_LS_KEY, JSON.stringify({ rate: data.usdToJpy, fetchedAt: data.fetchedAt }))
          } catch {}
        } else {
          tryFallback()
        }
      })
      .catch(tryFallback)
  }, [])

  const validity: FormValidity = {
    purchasePrice:  !isFieldInvalid(form.purchasePriceStr),
    salePrice:      !isFieldInvalid(form.salePriceStr),
    packingCost:    !isFieldInvalid(form.packingCostStr),
    workMinutes:    !isFieldInvalid(form.workMinutesStr),
    exchangeRate:   !isFieldInvalid(form.exchangeRateStr),
    customShipping: !isFieldInvalid(form.customShippingStr),
  }

  const result = useMemo(() => {
    const rate = parseNonNeg(form.exchangeRateStr) || 150
    return calcProfit({
      purchasePriceJpy: parseNonNeg(form.purchasePriceStr),
      salePriceUsd:     parseNonNeg(form.salePriceStr),
      exchangeRate:     rate,
      category:         form.category,
      shippingCostJpy:  resolveShippingCost(form.shippingPlanId, parseNonNeg(form.customShippingStr)),
      packingCostJpy:   parseNonNeg(form.packingCostStr),
      workMinutes:      parseNonNeg(form.workMinutesStr),
    })
  }, [form])

  const displayRate = parseNonNeg(form.exchangeRateStr) || 150

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b px-4 py-3 shadow-sm">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-gray-900">利益計算シミュレーター</h1>
            <p className="text-xs text-gray-500 mt-0.5">入力するたびにリアルタイムで更新されます</p>
          </div>
          <RateDisplay status={rateStatus} fetchedAt={rateFetchedAt} rate={displayRate} />
        </div>
      </header>

      {rateStatus === 'fallback' && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-700 text-center">
          為替レートの取得に失敗しました。前回値を使用しています。
        </div>
      )}
      {rateStatus === 'error' && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2 text-xs text-red-700 text-center">
          為替レートを取得できませんでした。レートを手動で入力してください。
        </div>
      )}

      <main className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">① 条件を入力</h2>
            <CalculatorForm
              value={form}
              onChange={setForm}
              validity={validity}
              rateStatus={rateStatus}
            />
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h2 className="text-sm font-semibold text-gray-700 mb-4">② 計算結果</h2>
              <ProfitResult result={result} />
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <ProfitChart result={result} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function RateDisplay({ status, fetchedAt, rate }: { status: RateStatus; fetchedAt: string; rate: number }) {
  if (status === 'loading') {
    return <span className="text-xs text-gray-400">レート取得中...</span>
  }
  const timeStr = fetchedAt
    ? new Date(fetchedAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : ''
  return (
    <div className="text-right">
      <p className="text-sm font-semibold text-gray-800">1 USD = {rate.toFixed(2)} JPY</p>
      {timeStr && <p className="text-xs text-gray-400">取得: {timeStr}</p>}
    </div>
  )
}