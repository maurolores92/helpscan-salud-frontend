import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import type { DocumentSignatureInfo } from 'src/types/apps/documentSignatureTypes'
import { getSignaturesOnPage } from './pageSignatures'
import { formatSignatureDate } from './signatureCaption'

interface PageSignatureChipProps {
  signatureInfo?: DocumentSignatureInfo | null
  page: number | null
}

/** "Hoja firmada" en el visor cuando la hoja abierta ya tiene firma (con quién y cuándo en el tooltip). */
const PageSignatureChip = ({ signatureInfo, page }: PageSignatureChipProps) => {
  const signatures = page !== null ? getSignaturesOnPage(signatureInfo, page) : []
  if (!signatures.length) return null

  const detail = signatures
    .map(signature => `${signature.signerName} (${formatSignatureDate(new Date(signature.signedAt))})`)
    .join(', ')

  return (
    <Tooltip title={`Firmada por ${detail}`}>
      <Chip size='small' color='success' icon={<Icon icon='tabler:signature' fontSize={16} />} label='Hoja firmada' />
    </Tooltip>
  )
}

export default PageSignatureChip
