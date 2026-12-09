import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface DocumentBulkSelectionBarProps {
  selectedCount: number
  onClearSelection: () => void
  onDeleteSelected: () => void
  /** Abre el armado de entrega (ordenar y descargar) con los documentos seleccionados. */
  onBuildBundle: () => void
  /** Asocia los seleccionados a un paciente. Se omite si el usuario no puede cargar documentos. */
  onAssignPatient?: () => void
  /** Seleccionados con paciente sugerido por la IA, sin confirmar. */
  suggestedCount?: number
  onAcceptSuggestions?: () => void
  /** Abre "Asociar a expediente". Se omite si el usuario no puede editar expedientes. */
  onAssignCaseFile?: () => void
}

/** Barra de acciones masivas visible cuando hay documentos seleccionados en el listado. */
const DocumentBulkSelectionBar = ({
  selectedCount,
  onClearSelection,
  onDeleteSelected,
  onBuildBundle,
  onAssignPatient,
  suggestedCount = 0,
  onAcceptSuggestions,
  onAssignCaseFile
}: DocumentBulkSelectionBarProps) => {
  if (selectedCount === 0) return null

  return (
    <Box
      sx={{
        mx: 4,
        mb: 3,
        p: 2,
        px: 3,
        borderRadius: 1,
        bgcolor: theme => (theme.palette.mode === 'light' ? 'rgba(234, 84, 85, 0.08)' : 'rgba(234, 84, 85, 0.16)'),
        border: 1,
        borderColor: 'error.main',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Chip label={selectedCount} color='error' size='small' sx={{ fontWeight: 700 }} />
        <Typography variant='body2' sx={{ fontWeight: 600, color: 'error.main' }}>
          {selectedCount === 1 ? 'documento seleccionado' : 'documentos seleccionados'}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Button size='small' variant='outlined' color='secondary' onClick={onClearSelection}>
          Deseleccionar
        </Button>
        {onAcceptSuggestions && suggestedCount > 0 && (
          <Button size='small' variant='contained' color='success' startIcon={<Icon icon='tabler:user-check' />} onClick={onAcceptSuggestions}>
            Confirmar pacientes sugeridos ({suggestedCount})
          </Button>
        )}
        {onAssignCaseFile && (
          <Button size='small' variant='contained' startIcon={<Icon icon='tabler:folder-check' />} onClick={onAssignCaseFile}>
            Asociar a expediente
          </Button>
        )}
        {onAssignPatient && (
          <Button size='small' variant='contained' color='info' startIcon={<Icon icon='tabler:user-plus' />} onClick={onAssignPatient}>
            Asignar paciente
          </Button>
        )}
        <Button
          size='small'
          variant='contained'
          startIcon={<Icon icon='tabler:file-download' />}
          onClick={onBuildBundle}
          sx={{ fontWeight: 600 }}
        >
          Armar entrega ({selectedCount})
        </Button>
        <Button
          size='small'
          variant='contained'
          color='error'
          startIcon={<Icon icon='tabler:trash' />}
          onClick={onDeleteSelected}
          sx={{ fontWeight: 600 }}
        >
          Eliminar seleccionados ({selectedCount})
        </Button>
      </Box>
    </Box>
  )
}

export default DocumentBulkSelectionBar
