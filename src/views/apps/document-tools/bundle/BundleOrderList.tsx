import React from 'react'
import { closestCenter, DndContext, DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { BundleItem } from 'src/types/apps/documentToolsTypes'
import SortableBundleItem from './SortableBundleItem'

interface BundleOrderListProps {
  items: BundleItem[]
  onMove: (activeId: number, overId: number) => void
  onRemove: (documentId: number) => void
}

/** Lista ordenable por arrastre (mouse, táctil o teclado: Espacio para tomar, flechas para mover). */
const BundleOrderList = ({ items, onMove, onRemove }: BundleOrderListProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) onMove(Number(active.id), Number(over.id))
  }

  if (!items.length) {
    return (
      <Typography variant='body2' sx={{ color: 'text.secondary', py: 6, textAlign: 'center' }}>
        No hay documentos en esta entrega.
      </Typography>
    )
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map(item => item.documentId)} strategy={verticalListSortingStrategy}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((item, index) => (
            <SortableBundleItem key={item.documentId} item={item} position={index + 1} onRemove={onRemove} />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  )
}

export default BundleOrderList
