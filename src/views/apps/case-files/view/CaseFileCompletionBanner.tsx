
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import Button from '@mui/material/Button'
import Icon from 'src/@core/components/icon'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'

interface CaseFileCompletionBannerProps {
  caseFile: CaseFileDetail
  canGenerate: boolean
  onGenerate: () => void
}

/** Aviso destacado: expediente completo (y si faltan generar documentos) o qué documentos obligatorios faltan. */
const CaseFileCompletionBanner = ({ caseFile, canGenerate, onGenerate }: CaseFileCompletionBannerProps) => {
  const pending = caseFile.pendingSelectionCount ?? 0

  if (caseFile.progress.isComplete && pending > 0) {
    return (
      <Alert
        severity='success'
        sx={{ mb: 4 }}
        action={
          canGenerate && (
            <Button color='inherit' variant='outlined' size='small' onClick={onGenerate} startIcon={<Icon icon='tabler:files' />}>
              Generar documentos
            </Button>
          )
        }
      >
        <AlertTitle>Expediente completo</AlertTitle>
        Tiene {pending} {pending === 1 ? 'grupo de hojas asociado' : 'grupos de hojas asociados'} sin generar. Generá los documentos para
        poder armar la entrega.
      </Alert>
    )
  }
}

export default CaseFileCompletionBanner
