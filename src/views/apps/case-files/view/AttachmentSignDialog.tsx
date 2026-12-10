import React from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Typography from '@mui/material/Typography'
import PdfPagePreviewDialog from 'src/components/documents/PdfPagePreviewDialog'
import {
  DocumentSigningActions,
  DocumentSigningDialogs,
  DocumentSigningNotice,
  DocumentSigningOverlay
} from 'src/components/signature/DocumentSigningControls'
import PageSignatureChip from 'src/components/signature/PageSignatureChip'
import type { AttachmentSigning } from '../hooks/useAttachmentSigning'

/** Visor del documento a firmar (mismo visor que "Separar hojas") con el botón "Agregar firma". */
const AttachmentSignDialog = ({ state }: { state: AttachmentSigning }) => {
  const { target, pdf, preview, signing, close } = state
  if (!target) return null

  if (!pdf.pdf) {
    return (
      <Dialog open onClose={close} maxWidth='xs' fullWidth>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 8 }}>
          {pdf.error ? (
            <Typography color='error'>{pdf.error}</Typography>
          ) : (
            <>
              <CircularProgress />
              <Typography variant='body2'>Abriendo {target.name}…</Typography>
            </>
          )}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <>
      <PdfPagePreviewDialog
        pdf={pdf.pdf}
        pageCount={pdf.pageCount}
        preview={preview}
        onClose={close}
        titleAdornment={
          <>
            <Box component='span' sx={{ color: 'text.secondary', typography: 'body2', minWidth: 0 }}>
              {target.name}
            </Box>
            <PageSignatureChip signatureInfo={target.signatureInfo} page={preview.page} />
          </>
        }
        notice={<DocumentSigningNotice signing={signing} page={preview.page} />}
        renderPageOverlay={page => <DocumentSigningOverlay signing={signing} page={page} />}
        actions={<DocumentSigningActions signing={signing} page={preview.page} />}
      />
      <DocumentSigningDialogs signing={signing} />
    </>
  )
}

export default AttachmentSignDialog
