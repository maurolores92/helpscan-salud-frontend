import React from 'react'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import { DocumentItem } from 'src/types/apps/documentTypes'

interface DocumentDeleteDialogsProps {
  docToDelete: DocumentItem | null
  isDeleting: boolean
  onConfirmDelete: () => void
  onCancelDelete: () => void
  bulkOpen: boolean
  bulkCount: number
  bulkSignedCount: number
  isBulkDeleting: boolean
  onConfirmBulkDelete: () => void
  onCancelBulkDelete: () => void
}

const signedWarning = (count: number) =>
  count === 1
    ? 'Hay 1 documento con firma electrónica. Al eliminarlo se pierde también la firma.'
    : `Hay ${count} documentos con firma electrónica. Al eliminarlos se pierden también sus firmas.`

/** Confirmaciones de eliminación individual y masiva de documentos. */
const DocumentDeleteDialogs = (props: DocumentDeleteDialogsProps) => (
  <>
    <ConfirmActionDialog
      open={Boolean(props.docToDelete)}
      title='¿Eliminar documento?'
      content={`¿Seguro que querés eliminar permanentemente "${props.docToDelete?.originalName}"? Se borrará el archivo de la bóveda y se liberará espacio en tu plan.`}
      confirmText='Sí, eliminar'
      cancelText='Cancelar'
      warning={props.docToDelete?.signedAt ? 'Este documento tiene firma electrónica. Al eliminarlo se pierde también la firma.' : undefined}
      color='error'
      loading={props.isDeleting}
      onConfirm={props.onConfirmDelete}
      onCancel={props.onCancelDelete}
    />
    <ConfirmActionDialog
      open={props.bulkOpen}
      title={`¿Eliminar ${props.bulkCount} documentos seleccionados?`}
      content={`¿Seguro que querés eliminar permanentemente los ${props.bulkCount} documentos seleccionados? Se borrarán los archivos de la bóveda. Esta operación no se puede deshacer.`}
      confirmText={`Sí, eliminar ${props.bulkCount} documentos`}
      cancelText='Cancelar'
      warning={props.bulkSignedCount > 0 ? signedWarning(props.bulkSignedCount) : undefined}
      color='error'
      loading={props.isBulkDeleting}
      onConfirm={props.onConfirmBulkDelete}
      onCancel={props.onCancelBulkDelete}
    />
  </>
)

export default DocumentDeleteDialogs
