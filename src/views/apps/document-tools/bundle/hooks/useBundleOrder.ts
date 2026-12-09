import { useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { BundleItem } from 'src/types/apps/documentToolsTypes'

interface OrderState {
  sourceKey: string
  items: BundleItem[]
}

/** Orden editable de la entrega. Se reinicia cuando cambia el origen (otro expediente o selección). */
export const useBundleOrder = (sourceKey: string | null, sourceItems: BundleItem[]) => {
  const [state, setState] = useState<OrderState | null>(null)
  const items = state && state.sourceKey === sourceKey ? state.items : sourceItems

  const commit = (next: BundleItem[]) => sourceKey && setState({ sourceKey, items: next })

  const move = (activeId: number, overId: number) => {
    const from = items.findIndex(item => item.documentId === activeId)
    const to = items.findIndex(item => item.documentId === overId)
    if (from < 0 || to < 0 || from === to) return
    commit(arrayMove(items, from, to))
  }

  return {
    items,
    move,
    remove: (documentId: number) => commit(items.filter(item => item.documentId !== documentId)),
    reset: () => setState(null)
  }
}
