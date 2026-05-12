'use client'

import { DndContext, DragEndEvent, DragOverlay, PointerSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import { KanbanColumn } from './KanbanColumn'
import { ItemCard } from './ItemCard'
import type { Item } from '@/types/database'
import type { ItemStatus } from '@/types/dashboard'
import { STATUS_COLUMNS } from '@/types/dashboard'
import { useState } from 'react'

type Props = {
  items: Item[]
  onStatusChange: (itemId: string, newStatus: ItemStatus) => Promise<void>
  onSaleClick: (item: Item) => void
}

export function KanbanBoard({ items, onStatusChange, onSaleClick }: Props) {
  const [activeItem, setActiveItem] = useState<Item | null>(null)

  // PointerSensor（マウス）とTouchSensor（モバイル）を有効化
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  )

  function handleDragStart(event: { active: { id: string | number } }) {
    const found = items.find((i) => i.id === String(event.active.id))
    setActiveItem(found ?? null)
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveItem(null)
    const { active, over } = event
    if (!over) return

    const itemId = String(active.id)
    const newStatus = String(over.id) as ItemStatus
    const item = items.find((i) => i.id === itemId)

    if (!item || item.status === newStatus) return

    // sold列へのD&Dは売上モーダル経由にする
    if (newStatus === 'sold') {
      onSaleClick(item)
      return
    }

    await onStatusChange(itemId, newStatus)
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STATUS_COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            items={items.filter((i) => i.status === status)}
            onSaleClick={onSaleClick}
          />
        ))}
      </div>

      {/* ドラッグ中のプレビュー */}
      <DragOverlay>
        {activeItem && (
          <div className="opacity-90 rotate-2 scale-105">
            <ItemCard item={activeItem} onSaleClick={() => {}} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
