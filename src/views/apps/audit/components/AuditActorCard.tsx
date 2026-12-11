import React from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import CustomChip from 'src/@core/components/mui/chip'
import { roleChipColor } from '../utils/auditFormatters'

const resolveActorName = (audit: any): string => {
  if (audit.user) return `${audit.user.name || ''} ${audit.user.lastName || ''}`.trim()

  return audit.userName || (audit.userId ? `Usuario ID #${audit.userId}` : 'Sistema')
}

/** Tarjeta "Usuario responsable" del detalle de auditoría: nombre, email y rol. */
const AuditActorCard = ({ audit }: { audit: any }) => {
  const role = audit.user?.role

  return (
    <Card variant='outlined' sx={{ p: 2.5, borderRadius: 2, height: '100%' }}>
      <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 700, mb: 1.5, display: 'block' }}>
        USUARIO RESPONSABLE
      </Typography>
      <Box sx={{ overflow: 'hidden' }}>
        <Typography variant='subtitle2' noWrap sx={{ fontWeight: 700 }}>
          {resolveActorName(audit)}
        </Typography>
        <Typography variant='caption' noWrap sx={{ color: 'text.secondary', display: 'block' }}>
          {audit.user?.email || '-'}
        </Typography>
        <CustomChip
          rounded
          size='small'
          skin='light'
          color={roleChipColor(role?.slug)}
          label={role?.name || 'Sistema'}
          sx={{ mt: 1, fontWeight: 600, textTransform: 'capitalize' }}
        />
      </Box>
    </Card>
  )
}

export default AuditActorCard
