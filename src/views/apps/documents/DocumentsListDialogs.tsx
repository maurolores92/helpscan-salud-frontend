import React from 'react'
import PdfViewerModal, { PdfViewerTab } from 'src/components/documents/PdfViewerModal'
import DocumentValidationModal from 'src/components/documents/DocumentValidationModal'
import DocumentDeleteDialogs from './DocumentDeleteDialogs'
import { useDocumentsManager } from './hooks/useDocumentsManager'

interface DocumentsListDialogsProps {
  manager: ReturnType<typeof useDocumentsManager>
  previewInitialTab: PdfViewerTab
}

/** Modales del listado: visor de PDF, validación y confirmaciones de borrado. */
const DocumentsListDialogs = ({ manager: m, previewInitialTab }: DocumentsListDialogsProps) => (
  <>
    <PdfViewerModal
      open={Boolean(m.previewDoc)}
      document={m.previewDoc}
      initialTab={previewInitialTab}
      onClose={() => m.setPreviewDoc(null)}
      onReprocess={m.handleReprocess}
      reprocessing={Boolean(m.previewDoc && m.reprocessingId === m.previewDoc.id)}
    />

    <DocumentValidationModal
      open={Boolean(m.validatingDoc)}
      document={m.validatingDoc}
      onClose={() => m.setValidatingDoc(null)}
      onValidate={m.handleValidate}
      onReject={m.handleReject}
      isValidating={m.validating}
      onReprocess={m.handleReprocess}
      reprocessing={Boolean(m.validatingDoc && m.reprocessingId === m.validatingDoc.id)}
    />

    <DocumentDeleteDialogs
      docToDelete={m.docToDelete}
      isDeleting={m.isDeleting}
      onConfirmDelete={m.handleDeleteConfirm}
      onCancelDelete={() => m.setDocToDelete(null)}
      bulkOpen={m.isBulkDeleteOpen}
      bulkCount={m.selectedRowIds.length}
      bulkSignedCount={m.data.filter(doc => doc.signedAt && m.selectedRowIds.includes(doc.id)).length}
      isBulkDeleting={m.isBulkDeleting}
      onConfirmBulkDelete={m.handleBulkDeleteConfirm}
      onCancelBulkDelete={() => m.setIsBulkDeleteOpen(false)}
    />
  </>
)

export default DocumentsListDialogs
