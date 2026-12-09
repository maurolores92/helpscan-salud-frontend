import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { alpha, useTheme } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import { CaseFileChecklistItem } from 'src/types/apps/caseFileTypes'

interface RequirementAssignItemProps {
  item: CaseFileChecklistItem
  selectedCount: number
  busy: boolean
  onAssignSelected: (requirementId: number) => void
}

/** Tipo de documento del expediente: destino de los documentos seleccionados, con check cuando está cumplido. */
const RequirementAssignItem = ({ item, selectedCount, busy, onAssignSelected }: RequirementAssignItemProps) => {
  const theme = useTheme()
  const count = item.attachments.length

  return (
    <Box
      sx={{
        p: 2.5,
        borderRadius: 1,
        border: 1,
        borderColor: item.isFulfilled ? 'success.main' : 'divider',
        bgcolor: item.isFulfilled ? alpha(theme.palette.success.main, 0.06) : 'background.paper',
        display: 'flex',
        alignItems: 'center',
        gap: 2
      }}
    >
      <Box sx={{ color: item.isFulfilled ? 'success.main' : 'text.disabled', display: 'flex' }}>
        <Icon icon={item.isFulfilled ? 'tabler:circle-check-filled' : 'tabler:circle-dashed'} fontSize={24} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
          {item.documentTypeName}
        </Typography>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {item.isRequired ? 'Obligatorio' : 'Opcional'} ·{' '}
          {count ? `${count} ${count === 1 ? 'documento' : 'documentos'}` : 'Sin documentos'}
          {!item.allowMultiple && ' · admite uno'}
        </Typography>
      </Box>
      <Button
        size='small'
        variant='contained'
        disabled={busy || !selectedCount}
        onClick={() => onAssignSelected(item.requirementId)}
        startIcon={<Icon icon='tabler:plus' fontSize={16} />}
      >
        Asignar ({selectedCount})
      </Button>
    </Box>
  )
}

export default RequirementAssignItem
