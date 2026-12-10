import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import type { DocumentSignatureInfo } from 'src/types/apps/documentSignatureTypes'
import { describeSignersByPage, getPageSignatures } from './pageSignatures'
import { formatSignatureDate } from './signatureCaption'

interface SignedDocumentChipProps {
  signatureInfo?: DocumentSignatureInfo | null
  /** Solo el ícono (para chips chicos dentro de una fila). */
  compact?: boolean
}

/** Indica que el PDF tiene hojas firmadas electrónicamente; el tooltip detalla quién firmó cada hoja. */
const SignedDocumentChip = ({ signatureInfo, compact = false }: SignedDocumentChipProps) => {
  const signedPages = new Set(getPageSignatures(signatureInfo).map(signature => signature.page)).size
  const label = signedPages > 1 ? `${signedPages} hojas firmadas` : 'Firmado electrónicamente'

  return (
    <Tooltip
      title={
        <Box>
          {describeSignersByPage(signatureInfo).map(line => (
            <Typography key={line} variant='caption' sx={{ display: 'block', fontWeight: 600, color: 'inherit' }}>
              {line}
            </Typography>
          ))}
          {signatureInfo && (
            <Typography variant='caption' sx={{ display: 'block', color: 'inherit' }}>
              Última firma: {formatSignatureDate(new Date(signatureInfo.signedAt))}. El PDF está sellado: cualquier
              cambio fuera de HelpScan se detecta.
            </Typography>
          )}
        </Box>
      }
    >
      {compact ? (
        <Box component='span' sx={{ display: 'inline-flex', color: 'success.main' }} aria-label={label}>
          <Icon icon='tabler:signature' fontSize={14} />
        </Box>
      ) : (
        <Chip size='small' color='success' variant='outlined' icon={<Icon icon='tabler:signature' fontSize={16} />} label={label} />
      )}
    </Tooltip>
  )
}

export default SignedDocumentChip
