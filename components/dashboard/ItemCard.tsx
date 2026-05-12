'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import type { Item } from '@/types/database'

type Props = {
  item: Item
  onSaleClick: (item: Item) => void
}

const CONDITION_LABELS: Record<Item['condition'], string> = {
  new: '新品',
  like_new: '美品',
  good: '良品',
  fair: '並品',
  poor: '難あり',
}

export function ItemCard({ item, onSaleClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
  })

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined

  const thumb = item.images[0]

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`bg-white rounded-lg border border-gray-200 shadow-sm p-3 cursor-grab active:cursor-grabbing select-none transition-shadow ${
        isDragging ? 'opacity-40 shadow-lg' : 'hover:shadow-md'
      }`}
    >
      {/* サムネイル */}
      {thumb && (
        <img
          src={thumb}
          alt={item.name}
          className="w-full h-24 object-cover rounded-md mb-2"
        />
      )}

      {/* 商品名 */}
      <p className="text-sm font-semibold text-gray-800 leading-tight line-clamp-2">
        {item.name}
      </p>

      {/* コンディション */}
      <p className="text-xs text-gray-500 mt-1">{CONDITION_LABELS[item.condition]}</p>

      {/* 仕入れ価格 */}
      <p className="text-xs font-medium text-gray-700 mt-1">
        仕入れ ¥{item.purchase_price.toLocaleString('ja-JP')}
      </p>

      {/* 売上記録ボタン（出品中のみ） */}
      {item.status === 'listed' && (
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onSaleClick(item) }}
          className="mt-2 w-full text-xs bg-green-600 text-white py-1 rounded-md hover:bg-green-700 transition-colors"
        >
          売上を記録する
        </button>
      )}
    </div>
  )
}
