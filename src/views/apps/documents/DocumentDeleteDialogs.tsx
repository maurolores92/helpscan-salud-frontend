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
  isBulkDeleting: boolean
  onConfirmBulkDelete: () => void
  onCancelBulkDelete: () => void
}

/** Confirmaciones de eliminación individual y masiva de documentos. */
const DocumentDeleteDialogs = (props: DocumentDeleteDialogsProps) => (
  <>
    <ConfirmActionDialog
      open={Boolean(props.docToDelete)}
      title='¿Eliminar documento?'
      content={`¿Seguro que querés eliminar permanentemente "${props.docToDelete?.originalName}"? Se borrará el archivo de la bóveda y se liberará espacio en tu plan.`}
      confirmText='Sí, eliminar'
      cancelText='Cancelar'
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
      color='error'
      loading={props.isBulkDeleting}
      onConfirm={props.onConfirmBulkDelete}
      onCancel={props.onCancelBulkDelete}
    />
  </>
)

export default DocumentDeleteDialogs
