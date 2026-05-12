'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { calcSummary } from '@/lib/calcSummary'
import { SummaryCards } from '@/components/dashboard/SummaryCards'
import { KanbanBoard } from '@/components/dashboard/KanbanBoard'
import { AddItemModal } from '@/components/dashboard/AddItemModal'
import { SaleModal } from '@/components/dashboard/SaleModal'
import type { Item, Sale } from '@/types/database'
import type { ItemStatus, MonthlySummary } from '@/types/dashboard'

export default function DashboardPage() {
  const [items, setItems] = useState<Item[]>([])
  const [summary, setSummary] = useState<MonthlySummary>({
    totalSalesJpy: 0, totalProfitJpy: 0, listedCount: 0, totalInventoryJpy: 0,
  })
  const [showAddModal, setShowAddModal] = useState(false)
  const [saleItem, setSaleItem] = useState<Item | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // errorが変わったら3秒後に自動クリア
  useEffect(() => {
    if (!error) return
    const t = setTimeout(() => setError(null), 3000)
    return () => clearTimeout(t)
  }, [error])

  const loadData = useCallback(async () => {
    try {
      const [{ data: itemsData, error: itemsErr }, { data: salesData, error: salesErr }] =
        await Promise.all([
          supabase.from('items').select('*').order('created_at', { ascending: false }),
          supabase.from('sales').select('*').order('sold_at', { ascending: false }),
        ])

      if (itemsErr) throw new Error(itemsErr.message)
      if (salesErr) throw new Error(salesErr.message)

      const newItems = itemsData ?? []
      const newSales = (salesData ?? []) as Sale[]
      setItems(newItems)
      setSummary(calcSummary(newItems, newSales))
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'データの読み込みに失敗しました。')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()

    // Supabase Realtime: items・sales の変更を購読して複数デバイスで同期
    const channel = supabase
      .channel('dashboard-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, loadData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, loadData)
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [loadData])

  async function handleStatusChange(itemId: string, newStatus: ItemStatus) {
    // 楽観的更新でUXを向上
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, status: newStatus } : i))

    try {
      const res = await fetch(`/api/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'status', status: newStatus }),
      })
      const data = await res.json() as { error?: string }
      if (data.error) throw new Error(data.error)
    } catch {
      setError('ステータスの更新に失敗しました。元に戻します。')
      await loadData()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div>
          <h1 className="text-lg font-bold text-gray-900">在庫管理ダッシュボード</h1>
          <p className="text-xs text-gray-500">GAB – Global Asset Bridge</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 text-white text-sm px-4 py-2 rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          + 商品を登録
        </button>
      </header>

      {/* メインコンテンツ */}
      <main className="p-4 max-w-screen-xl mx-auto space-y-4">
        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-400 text-sm">
            読み込み中...
          </div>
        ) : (
          <>
            <SummaryCards summary={summary} />
            <KanbanBoard
              items={items}
              onStatusChange={handleStatusChange}
              onSaleClick={(item) => setSaleItem(item)}
            />
          </>
        )}
      </main>

      {/* モーダル */}
      {showAddModal && (
        <AddItemModal
          onClose={() => setShowAddModal(false)}
          onAdded={() => { setShowAddModal(false); loadData() }}
        />
      )}
      {saleItem && (
        <SaleModal
          item={saleItem}
          onClose={() => setSaleItem(null)}
          onRecorded={() => { setSaleItem(null); loadData() }}
        />
      )}
    </div>
  )
}
