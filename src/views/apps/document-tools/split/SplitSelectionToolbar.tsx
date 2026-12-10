import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface SplitSelectionToolbarProps {
  selectedCount: number
  /** Hojas seleccionadas que están descartadas (se pueden restaurar). */
  selectedDiscardedCount: number
  discardedCount: number
  showDiscarded: boolean
  busy: boolean
  onRemoveFromGroups: () => void
  onDiscard: () => void
  onRestore: () => void
  onClear: () => void
  onToggleShowDiscarded: () => void
}

/** Estado de la selección de hojas; la asignación se hace tocando un tipo de documento del panel. */
const SplitSelectionToolbar = (props: SplitSelectionToolbarProps) => {
  const { selectedCount, selectedDiscardedCount, discardedCount, busy } = props
  const disabled = selectedCount === 0
  const discardableCount = selectedCount - selectedDiscardedCount

  return (
    <Paper
      variant='outlined'
      sx={{ p: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, position: 'sticky', top: 72, zIndex: 3 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: disabled ? 'text.secondary' : 'primary.main', flex: 1, minWidth: 240 }}>
        <Icon icon={disabled ? 'tabler:hand-click' : 'tabler:arrow-big-right-lines'} fontSize={20} />
        <Typography variant='body2' sx={{ fontWeight: 600, color: 'inherit' }}>
          {disabled
            ? 'Seleccioná hojas: clic, Shift + clic para un rango o arrastrá el mouse. Doble clic para verla en grande.'
            : `${selectedCount} ${selectedCount === 1 ? 'hoja seleccionada' : 'hojas seleccionadas'}: tocá su tipo de documento a la derecha`}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, ml: 'auto' }}>
        {discardedCount > 0 && (
          <FormControlLabel
            control={<Switch size='small' checked={props.showDiscarded} onChange={props.onToggleShowDiscarded} />}
            label={`Mostrar descartadas (${discardedCount})`}
            slotProps={{ typography: { variant: 'body2' } }}
          />
        )}
        {selectedDiscardedCount > 0 && (
          <Button color='primary' disabled={busy} startIcon={<Icon icon='tabler:restore' />} onClick={props.onRestore}>
            Restaurar
          </Button>
        )}
        <Button color='error' disabled={busy || discardableCount === 0} startIcon={<Icon icon='tabler:trash' />} onClick={props.onDiscard}>
          Descartar
        </Button>
        <Button color='secondary' disabled={disabled} onClick={props.onRemoveFromGroups}>
          Quitar asociación
        </Button>
        <Button color='secondary' disabled={disabled} onClick={props.onClear}>
          Deseleccionar
        </Button>
      </Box>
    </Paper>
  )
}

export default SplitSelectionToolbar
