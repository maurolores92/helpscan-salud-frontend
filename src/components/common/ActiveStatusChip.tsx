import React from 'react'
import Chip from '@mui/material/Chip'

interface ActiveStatusChipProps {
  isActive: boolean
}

/** Chip "Activo / Inactivo" para registros de catálogo. */
const ActiveStatusChip = ({ isActive }: ActiveStatusChipProps) => (
  <Chip
    size='small'
    variant='outlined'
    color={isActive ? 'success' : 'secondary'}
    label={isActive ? 'Activo' : 'Inactivo'}
  />
)

export default ActiveStatusChip
