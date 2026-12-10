import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import type { DocumentSignatureInfo } from 'src/types/apps/documentSignatureTypes'
import { formatSignatureDate } from './signatureCaption'

interface SignedDocumentChipProps {
  signatureInfo?: DocumentSignatureInfo | null
  /** Solo el candado (para chips chicos dentro de una fila). */
  compact?: boolean
}

/** Indica que el PDF está firmado electrónicamente (y por lo tanto bloqueado), con quién y cuándo en el tooltip. */
const SignedDocumentChip = ({ signatureInfo, compact = false }: SignedDocumentChipProps) => {
  const detail = signatureInfo
    ? `Firmado por ${signatureInfo.signerName} el ${formatSignatureDate(new Date(signatureInfo.signedAt))}`
    : 'Firmado electrónicamente'

  return (
    <Tooltip
      title={
        <Box>
          <Typography variant='caption' sx={{ display: 'block', fontWeight: 600, color: 'inherit' }}>
            {detail}
          </Typography>
          <Typography variant='caption' sx={{ display: 'block', color: 'inherit' }}>
            {signatureInfo?.inheritedFromDocumentId
              ? 'Separado de un documento firmado. '
              : ''}
            El PDF está sellado y no admite cambios.
          </Typography>
        </Box>
      }
    >
      {compact ? (
        <Box component='span' sx={{ display: 'inline-flex', color: 'success.main' }} aria-label='Firmado electrónicamente'>
          <Icon icon='tabler:lock' fontSize={14} />
        </Box>
      ) : (
        <Chip size='small' color='success' variant='outlined' icon={<Icon icon='tabler:lock' fontSize={16} />} label='Firmado electrónicamente' />
      )}
    </Tooltip>
  )
}

export default SignedDocumentChip
