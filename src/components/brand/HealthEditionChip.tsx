import React from 'react'
import Chip, { ChipProps } from '@mui/material/Chip'
import Icon from 'src/@core/components/icon'

interface HealthEditionChipProps {
  size?: 'small' | 'medium'
  sx?: ChipProps['sx']
}

/** Chip "Salud" que distingue la edición HelpScan Salud de la administrativa. */
const HealthEditionChip = ({ size = 'small', sx }: HealthEditionChipProps) => (
  <Chip
    label='Salud'
    color='primary'
    size={size}
    icon={<Icon icon='tabler:heart-plus' fontSize={size === 'small' ? 13 : 16} />}
    sx={{
      fontWeight: 700,
      letterSpacing: 0.4,
      ...(size === 'small' && { height: 18, fontSize: '0.65rem', '& .MuiChip-label': { px: 0.75 } }),
      ...sx
    }}
  />
)

export default HealthEditionChip
