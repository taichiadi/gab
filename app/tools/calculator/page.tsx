'use client'

import { useState, useEffect, useMemo } from 'react'
import { CalculatorForm } from '@/components/calculator/CalculatorForm'
import { ProfitResult } from '@/components/calculator/ProfitResult'
import { ProfitChart } from '@/components/calculator/ProfitChart'
import { calculateProfit } from '@/lib/profit'
import type { CalculatorInput } from '@/types/calculator'

const DEFAULT_EXCHANGE_RATE = 150.0

const DEFAULT_INPUT: CalculatorInput = {
  category: 'camera',
  purchasePriceJpy: 30000,
  salePriceUsd: 400,
  weightG: 800,
  carrier: 'ems',
  destination: 'us',
  packingCostJpy: 300,
  workHours: 2,
  exchangeRate: DEFAULT_EXCHANGE_RATE,
}

type RateState =
  | { status: 'loading' }
  | { status: 'ok'; rate: number; fetchedAt: string }
  | { status: 'error'; fallback: number }

export default function CalculatorPage() {
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_INPUT)
  const [rateState, setRateState] = useState<RateState>({ status: 'loading' })

  // 為替レートをAPIルート経由で取得（APIキーをクライアントに公開しない）
  useEffect(() => {
    fetch('/api/exchange-rate')
      .then((r) => r.json() as Promise<{ usdToJpy?: number; fetchedAt?: string; error?: string }>)
      .then((data) => {
        if (data.usdToJpy) {
          setRateState({ status: 'ok', rate: data.usdToJpy, fetchedAt: data.fetchedAt ?? '' })
          setInput((prev) => ({ ...prev, exchangeRate: data.usdToJpy! }))
        } else {
          setRateState({ status: 'error', fallback: DEFAULT_EXCHANGE_RATE })
        }
      })
      .catch(() => setRateState({ status: 'error', fallback: DEFAULT_EXCHANGE_RATE }))
  }, [])

  // 入力が変わるたびにリアルタイムで計算（useMemoで最適化）
  const result = useMemo(() => calculateProfit(input), [input])

  const currentRate =
    rateState.status === 'ok' ? rateState.rate : DEFAULT_EXCHANGE_RATE

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-900">利益計算シミュレーター</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              スライダーを動かすと利益がリアルタイムで更新されます
            </p>
          </div>
          {/* 為替レート表示 */}
          <div className="text-right">
            {rateState.status === 'loading' && (
              <span className="text-xs text-gray-400">レート取得中...</span>
            )}
            {rateState.status === 'ok' && (
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  1 USD = {rateState.rate.toFixed(2)} JPY
                </p>
                <p className="text-xs text-gray-400">
                  Open Exchange Rates より取得
                </p>
              </div>
            )}
            {rateState.status === 'error' && (
              <div>
                <p className="text-sm font-semibold text-amber-700">
                  1 USD = {DEFAULT_EXCHANGE_RATE} JPY（仮）
                </p>
                <p className="text-xs text-amber-500">レート取得失敗。手動で確認してください。</p>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* 左：入力フォーム */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border p-6">
            <CalculatorForm
              value={input}
              onChange={setInput}
              exchangeRate={currentRate}
              isLoadingRate={rateState.status === 'loading'}
            />
          </div>

          {/* 右：結果 */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <ProfitResult result={result} />
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <ProfitChart result={result} />
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}
