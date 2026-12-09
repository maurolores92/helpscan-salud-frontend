import React from 'react'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/types/apps/documentTypes'
import StatusChip from 'src/components/common/StatusChip'
import { formatDocumentUserName } from 'src/components/documents/validation/documentValidationStatus'

const SourceDetailLine = ({ icon, label, tooltip }: { icon: string; label: string; tooltip: string }) => (
  <Tooltip title={tooltip}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, maxWidth: 150 }}>
      <Icon icon={icon} fontSize={13} />
      <Typography variant='caption' color='text.secondary' noWrap sx={{ fontSize: '0.68rem', fontWeight: 500 }}>
        {label}
      </Typography>
    </Box>
  </Tooltip>
)

/**
 * Celda "Origen": canal de ingreso y quién lo cargó / impresora.
 */
const DocumentSourceCell = ({ row }: { row: DocumentItem }) => {
  const uploaderLabel = row.user ? formatDocumentUserName(row.user) || `Usuario #${row.user.id}` : ''

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, py: 0, justifyContent: 'center' }}>
      <StatusChip status={row.source} sx={{ height: 18, fontSize: '0.65rem', alignSelf: 'flex-start' }} />
      {uploaderLabel && (
        <SourceDetailLine
          icon='tabler:user'
          label={uploaderLabel}
          tooltip={`Originado por usuario: ${uploaderLabel}${row.user?.email ? ` (${row.user.email})` : ''}`}
        />
      )}
      {row.ftpDeviceName && (
        <SourceDetailLine
          icon='tabler:printer'
          label={row.ftpDeviceName}
          tooltip={`Impresora / Escáner: ${row.ftpDeviceName}`}
        />
      )}
    </Box>
  )
}

export default DocumentSourceCell
