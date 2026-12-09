import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { BundleItem } from 'src/types/apps/documentToolsTypes'

interface SortableBundleItemProps {
  item: BundleItem
  position: number
  onRemove: (documentId: number) => void
}

/** Tarjeta arrastrable de la entrega (se reordena con el mouse o con el teclado desde la manija). */
const SortableBundleItem = ({ item, position, onRemove }: SortableBundleItemProps) => {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.documentId
  })

  return (
    <Box
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        p: 3,
        border: 1,
        borderColor: isDragging ? 'primary.main' : 'divider',
        borderRadius: 1,
        bgcolor: 'background.paper',
        boxShadow: isDragging ? 6 : 0,
        position: 'relative',
        zIndex: isDragging ? 1 : 0
      }}
    >
      <IconButton
        ref={setActivatorNodeRef}
        size='small'
        aria-label={`Mover ${item.title}`}
        sx={{ cursor: 'grab', touchAction: 'none' }}
        {...attributes}
        {...listeners}
      >
        <Icon icon='tabler:grip-vertical' />
      </IconButton>
      <Typography variant='h6' sx={{ minWidth: 32, color: 'text.secondary' }}>
        {String(position).padStart(2, '0')}
      </Typography>
      <Icon icon='tabler:file-type-pdf' fontSize={26} />
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
          {item.title}
        </Typography>
        <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
          {item.subtitle}
        </Typography>
      </Box>
      <Tooltip title='Quitar de esta entrega'>
        <IconButton size='small' aria-label='Quitar de esta entrega' onClick={() => onRemove(item.documentId)}>
          <Icon icon='tabler:x' />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default SortableBundleItem
