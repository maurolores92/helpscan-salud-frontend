import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import StatusChip from 'src/components/common/StatusChip'
import { DocumentItem } from 'src/types/apps/documentTypes'

interface DocumentValidationHeaderProps {
  document: DocumentItem
  busy: boolean
  reprocessing: boolean
  onClose: () => void
  onReprocess?: (doc: DocumentItem) => void
  onOpenOriginEmail: () => void
}

const DocumentValidationHeader = ({
  document: doc,
  busy,
  reprocessing,
  onClose,
  onReprocess,
  onOpenOriginEmail
}: DocumentValidationHeaderProps) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      py: 2,
      px: 4,
      borderBottom: 1,
      borderColor: 'divider',
      backgroundColor: 'background.default'
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
      <Box
        sx={{
          width: 42,
          height: 42,
          borderRadius: 1.5,
          backgroundColor: 'warning.light',
          color: 'warning.main',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Icon icon='tabler:clipboard-check' fontSize={24} />
      </Box>
      <Box sx={{ overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant='h6' sx={{ fontWeight: 600 }}>
            Revisión y Validación #{doc.id}
          </Typography>
          <StatusChip status={doc.status} />
          <StatusChip status={doc.source} />
        </Box>
        <Typography variant='caption' color='text.secondary' noWrap>
          Archivo: {doc.originalName}
        </Typography>
      </Box>
    </Box>

    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {doc.source === 'EMAIL' && doc.sourceEmailId && (
        <Button
          size='small'
          variant='outlined'
          color='info'
          startIcon={<Icon icon='tabler:mail-opened' />}
          onClick={onOpenOriginEmail}
          sx={{ textTransform: 'none', height: 32 }}
        >
          Ver correo de origen
        </Button>
      )}
      {onReprocess && (
        <Button
          size='small'
          variant='outlined'
          startIcon={<Icon icon={reprocessing ? 'tabler:loader-2' : 'tabler:refresh'} />}
          disabled={reprocessing || busy}
          onClick={() => onReprocess(doc)}
          sx={{ textTransform: 'none', height: 32 }}
        >
          {reprocessing ? 'Reprocesando...' : 'Reprocesar'}
        </Button>
      )}
      <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
        <Icon icon='tabler:x' />
      </IconButton>
    </Box>
  </Box>
)

export default DocumentValidationHeader
