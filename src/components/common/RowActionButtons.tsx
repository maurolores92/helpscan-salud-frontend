import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'

interface RowActionButtonsProps {
  onEdit?: () => void
  onDelete?: () => void
  editLabel?: string
  deleteLabel?: string
}

/** Acciones estándar de una fila de tabla (editar / eliminar). Omití el handler para ocultar la acción. */
const RowActionButtons = ({ onEdit, onDelete, editLabel = 'Editar', deleteLabel = 'Eliminar' }: RowActionButtonsProps) => (
  <Box sx={{ display: 'flex', alignItems: 'center' }}>
    {onEdit && (
      <Tooltip title={editLabel}>
        <IconButton size='small' aria-label={editLabel} onClick={onEdit}>
          <Icon icon='tabler:edit' fontSize={20} />
        </IconButton>
      </Tooltip>
    )}
    {onDelete && (
      <Tooltip title={deleteLabel}>
        <IconButton size='small' color='error' aria-label={deleteLabel} onClick={onDelete}>
          <Icon icon='tabler:trash' fontSize={20} />
        </IconButton>
      </Tooltip>
    )}
  </Box>
)

export default RowActionButtons
