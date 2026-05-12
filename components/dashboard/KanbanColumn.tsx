'use client'

import { useDroppable } from '@dnd-kit/core'
import { ItemCard } from './ItemCard'
import type { Item } from '@/types/database'
import type { ItemStatus } from '@/types/dashboard'
import { STATUS_LABELS, STATUS_COLORS } from '@/types/dashboard'

type Props = {
  status: ItemStatus
  items: Item[]
  onSaleClick: (item: Item) => void
}

export function KanbanColumn({ status, items, onSaleClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const colors = STATUS_COLORS[status]

  return (
    <div className="flex flex-col min-h-[200px]">
      {/* 列ヘッダー */}
      <div className={`flex items-center justify-between px-3 py-2 rounded-t-xl border-b ${colors.bg} ${colors.border} border`}>
        <span className="text-sm font-bold text-gray-700">
          {STATUS_LABELS[status]}
        </span>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${colors.badge}`}>
          {items.length}
        </span>
      </div>

      {/* ドロップゾーン */}
      <div
        ref={setNodeRef}
        className={`flex-1 rounded-b-xl border border-t-0 p-2 space-y-2 transition-colors ${colors.border} ${
          isOver ? 'bg-blue-50 border-blue-400' : colors.bg
        }`}
      >
        {items.map((item) => (
          <ItemCard key={item.id} item={item} onSaleClick={onSaleClick} />
        ))}
        {items.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-6">
            ここにドロップ
          </p>
        )}
      </div>
    </div>
  )
}
