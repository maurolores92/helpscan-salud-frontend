import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface SplitSelectionToolbarProps {
  selectedCount: number
  onRemoveFromGroups: () => void
  onClear: () => void
}

/** Estado de la selección de hojas; la asignación se hace tocando un tipo de documento del panel. */
const SplitSelectionToolbar = ({ selectedCount, onRemoveFromGroups, onClear }: SplitSelectionToolbarProps) => {
  const disabled = selectedCount === 0

  return (
    <Paper
      variant='outlined'
      sx={{ p: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, position: 'sticky', top: 72, zIndex: 2 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: disabled ? 'text.secondary' : 'primary.main' }}>
        <Icon icon={disabled ? 'tabler:hand-click' : 'tabler:arrow-big-right-lines'} fontSize={20} />
        <Typography variant='body2' sx={{ fontWeight: 600, color: 'inherit' }}>
          {disabled
            ? 'Seleccioná hojas (clic, o Shift + clic para un rango)'
            : `${selectedCount} ${selectedCount === 1 ? 'hoja seleccionada' : 'hojas seleccionadas'}: tocá su tipo de documento a la derecha`}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto' }}>
        <Button color='secondary' disabled={disabled} onClick={onRemoveFromGroups}>
          Quitar asociación
        </Button>
        <Button color='secondary' disabled={disabled} onClick={onClear}>
          Deseleccionar
        </Button>
      </Box>
    </Paper>
  )
}

export default SplitSelectionToolbar
