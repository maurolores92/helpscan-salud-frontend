import React from 'react'
import Box from '@mui/material/Box'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'

/** Acciones relevantes para el historial de pacientes, expedientes y documentos. */
export const HISTORY_ACTION_OPTIONS = [
  { value: '', label: 'Todas las acciones' },
  { value: 'CREATE', label: 'Creación' },
  { value: 'UPDATE', label: 'Modificación' },
  { value: 'UPLOAD', label: 'Carga de PDF' },
  { value: 'ATTACH', label: 'Documento adjuntado' },
  { value: 'DETACH', label: 'Documento quitado' },
  { value: 'SIGN', label: 'Firma' },
  { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
  { value: 'DELETE', label: 'Eliminación' }
]

interface EntityHistoryFiltersProps {
  action: string
  onActionChange: (action: string) => void
  includeReads: boolean
  onIncludeReadsChange: (value: boolean) => void
}

/** Filtros del panel de historial: tipo de acción y mostrar/ocultar consultas. */
const EntityHistoryFilters = ({ action, onActionChange, includeReads, onIncludeReadsChange }: EntityHistoryFiltersProps) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
    <TextField
      select
      size='small'
      label='Acción'
      value={action}
      onChange={event => onActionChange(event.target.value)}
      sx={{ minWidth: 220 }}
    >
      {HISTORY_ACTION_OPTIONS.map(option => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
    <FormControlLabel
      control={<Switch checked={includeReads} onChange={event => onIncludeReadsChange(event.target.checked)} />}
      label='Incluir consultas de la ficha'
    />
  </Box>
)

export default EntityHistoryFilters
