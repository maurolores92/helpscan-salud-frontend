import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import EmailViewerDialog from 'src/views/apps/emails/EmailViewerDialog'
import { useDocumentPdfBlob } from 'src/hooks/useDocumentPdfBlob'
import { DocumentItem, ValidateDocumentPayload } from 'src/types/apps/documentTypes'
import DocumentRejectPanel from './validation/DocumentRejectPanel'
import DocumentReviewForm from './validation/DocumentReviewForm'
import DocumentValidationHeader from './validation/DocumentValidationHeader'
import {
  buildReviewDefaults,
  buildValidatePayload,
  DocumentReviewFormData,
  documentReviewSchema
} from './validation/documentReviewFormSchema'

interface DocumentValidationModalProps {
  open: boolean
  document: DocumentItem | null
  onClose: () => void
  onValidate: (payload: ValidateDocumentPayload) => Promise<void>
  onReject: (id: number, reason: string) => Promise<void>
  isValidating?: boolean
  onReprocess?: (doc: DocumentItem) => Promise<void>
  reprocessing?: boolean
}

/** Revisión humana: PDF a la izquierda y datos extraídos editables a la derecha. */
export const DocumentValidationModal = ({
  open,
  document: doc,
  onClose,
  onValidate,
  onReject,
  isValidating = false,
  onReprocess,
  reprocessing = false
}: DocumentValidationModalProps) => {
  const [rejecting, setRejecting] = useState(false)
  const [originEmailOpen, setOriginEmailOpen] = useState(false)
  const { blobUrl, loading: loadingPdf } = useDocumentPdfBlob(doc?.id, open)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<DocumentReviewFormData>({
    resolver: yupResolver(documentReviewSchema),
    defaultValues: buildReviewDefaults(doc)
  })

  // Al cambiar de documento se sale del modo rechazo (ajuste durante el render).
  const [previousDoc, setPreviousDoc] = useState(doc)
  if (doc !== previousDoc) {
    setPreviousDoc(doc)
    setRejecting(false)
  }

  useEffect(() => {
    reset(buildReviewDefaults(doc))
  }, [doc, reset])

  if (!doc) return null

  const submitValidation = handleSubmit(data => onValidate(buildValidatePayload(doc.id, data)))

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth='xl' slotProps={{ paper: { sx: { height: '92vh' } } }}>
        <DocumentValidationHeader
          document={doc}
          busy={isValidating}
          reprocessing={reprocessing}
          onClose={onClose}
          onReprocess={onReprocess}
          onOpenOriginEmail={() => setOriginEmailOpen(true)}
        />

        <DialogContent sx={{ p: 0, flex: 1, overflow: 'hidden', display: 'flex' }}>
          <Grid container sx={{ height: '100%', width: '100%' }}>
            <Grid
              size={{ xs: 12, md: 6 }}
              sx={{ height: '100%', borderRight: { md: 1 }, borderColor: 'divider', backgroundColor: '#2b2b2b' }}
            >
              {loadingPdf && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <CircularProgress sx={{ color: '#fff' }} />
                </Box>
              )}
              {!loadingPdf && blobUrl && (
                <Box
                  component='iframe'
                  src={`${blobUrl}#toolbar=1&navpanes=0`}
                  sx={{ width: '100%', height: '100%', border: 'none' }}
                  title='Vista previa PDF'
                />
              )}
              {!loadingPdf && !blobUrl && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography sx={{ color: '#ccc' }}>No se pudo cargar la vista previa del PDF</Typography>
                </Box>
              )}
            </Grid>

            <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%', overflowY: 'auto', p: 3 }}>
              {rejecting ? (
                <DocumentRejectPanel
                  disabled={isValidating}
                  onCancel={() => setRejecting(false)}
                  onConfirm={reason => onReject(doc.id, reason)}
                />
              ) : (
                <Alert severity='info' icon={<Icon icon='tabler:sparkles' />} sx={{ mb: 2.5 }}>
                  Datos sugeridos por la IA. Revisalos y corregilos antes de validar.
                </Alert>
              )}

              {doc.errorMessage && (
                <Alert severity='warning' sx={{ mb: 2.5 }}>
                  {doc.errorMessage}
                </Alert>
              )}

              <DocumentReviewForm control={control} errors={errors} disabled={isValidating} />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions
          sx={{ py: 2, px: 4, borderTop: 1, borderColor: 'divider', justifyContent: 'space-between' }}
        >
          <Button
            variant='outlined'
            color='error'
            startIcon={<Icon icon='tabler:circle-x' />}
            onClick={() => setRejecting(true)}
            disabled={isValidating || rejecting}
          >
            Rechazar
          </Button>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button variant='outlined' color='secondary' onClick={onClose} disabled={isValidating}>
              Cancelar
            </Button>
            <Button
              variant='contained'
              color='success'
              startIcon={isValidating ? <CircularProgress size={18} color='inherit' /> : <Icon icon='tabler:check' />}
              onClick={submitValidation}
              disabled={isValidating}
            >
              {isValidating ? 'Guardando...' : 'Validar y confirmar'}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      <EmailViewerDialog
        open={originEmailOpen}
        emailId={doc.sourceEmailId ?? null}
        onClose={() => setOriginEmailOpen(false)}
      />
    </>
  )
}

export default DocumentValidationModal
