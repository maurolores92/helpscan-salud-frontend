import React from 'react'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Icon from 'src/@core/components/icon'
import PdfPagePreviewDialog from 'src/components/documents/PdfPagePreviewDialog'
import {
  DocumentSigningActions,
  DocumentSigningDialogs,
  DocumentSigningNotice,
  DocumentSigningOverlay
} from 'src/components/signature/DocumentSigningControls'
import PageSignatureChip from 'src/components/signature/PageSignatureChip'
import SignedDocumentChip from 'src/components/signature/SignedDocumentChip'
import type { PdfPagePreviewState } from 'src/hooks/usePdfPagePreview'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'
import type { PageGroupInfo } from './hooks/usePageGroupLookup'
import type { SplitSigning } from './hooks/useSplitSigning'

interface SplitPagePreviewDialogProps {
  pdf: PdfDocumentProxy
  pageCount: number
  preview: PdfPagePreviewState
  splitSigning: SplitSigning
  getPageGroup: (page: number) => PageGroupInfo
  isSelected: (page: number) => boolean
  isDiscarded: (page: number) => boolean
  onToggleSelect: (page: number) => void
  onDiscard: (page: number) => void
  onRestore: (page: number) => void
}

/** Hoja ampliada del lote: selección, descarte y "Agregar firma" sobre el visor genérico. */
const SplitPagePreviewDialog = ({ pdf, pageCount, preview, splitSigning, getPageGroup, ...props }: SplitPagePreviewDialogProps) => {
  const { signing, canSign, isSigned, signatureInfo } = splitSigning
  const { page } = preview
  const group = page !== null ? getPageGroup(page) : null
  const selected = page !== null && props.isSelected(page)
  const discarded = page !== null && props.isDiscarded(page)

  const handleClose = () => {
    signing.cancel()
    preview.close()
  }

  const pageActions = (
    <>
      <Button
        variant={selected ? 'outlined' : 'contained'}
        startIcon={<Icon icon={selected ? 'tabler:square-check' : 'tabler:square'} />}
        onClick={() => page !== null && props.onToggleSelect(page)}
      >
        {selected ? 'Quitar de la selección' : 'Seleccionar hoja'}
      </Button>
      {discarded ? (
        <Button startIcon={<Icon icon='tabler:restore' />} onClick={() => page !== null && props.onRestore(page)}>
          Restaurar
        </Button>
      ) : (
        <Button color='error' startIcon={<Icon icon='tabler:trash' />} onClick={() => page !== null && props.onDiscard(page)}>
          Descartar
        </Button>
      )}
    </>
  )

  return (
    <>
      <PdfPagePreviewDialog
        pdf={pdf}
        pageCount={pageCount}
        preview={preview}
        onClose={handleClose}
        titleAdornment={
          <>
            <Chip
              size='small'
              label={discarded ? 'Descartada' : (group?.label ?? 'Sin asignar')}
              sx={group?.color && !discarded ? { bgcolor: group.color, color: 'common.white' } : undefined}
            />
            <PageSignatureChip signatureInfo={signatureInfo} page={page} />
            {isSigned && <SignedDocumentChip signatureInfo={signatureInfo} />}
          </>
        }
        notice={<DocumentSigningNotice signing={signing} page={page} />}
        renderPageOverlay={currentPage => <DocumentSigningOverlay signing={signing} page={currentPage} />}
        actions={
          <>
            {!signing.placing && pageActions}
            {canSign && <DocumentSigningActions signing={signing} page={page} />}
          </>
        }
      />
      <DocumentSigningDialogs signing={signing} />
    </>
  )
}

export default SplitPagePreviewDialog
