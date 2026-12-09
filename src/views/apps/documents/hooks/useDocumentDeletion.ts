import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { deleteDocument, deleteMultipleDocuments } from 'src/store/apps/documents'
import { DocumentItem } from 'src/types/apps/documentTypes'

const errorMessage = (err: unknown, fallback: string) => (err as { message?: string })?.message || fallback

/** Eliminación individual y masiva de documentos, con estado para los diálogos de confirmación. */
export const useDocumentDeletion = (onDeleted: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [docToDelete, setDocToDelete] = useState<DocumentItem | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedRowIds, setSelectedRowIds] = useState<number[]>([])
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false)
  const [isBulkDeleting, setIsBulkDeleting] = useState(false)

  const handleDeleteConfirm = async () => {
    if (!docToDelete) return
    try {
      setIsDeleting(true)
      await dispatch(deleteDocument(docToDelete.id)).unwrap()
      toast.success('Documento eliminado correctamente')
      setDocToDelete(null)
      onDeleted()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al eliminar el documento'))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleBulkDeleteConfirm = async () => {
    if (selectedRowIds.length === 0) return
    try {
      setIsBulkDeleting(true)
      const res = (await dispatch(deleteMultipleDocuments(selectedRowIds)).unwrap()) as { count?: number }
      const count = res?.count ?? selectedRowIds.length
      toast.success(count === 1 ? '1 documento eliminado correctamente' : `${count} documentos eliminados correctamente`)
      setSelectedRowIds([])
      setIsBulkDeleteOpen(false)
      onDeleted()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al eliminar los documentos seleccionados'))
    } finally {
      setIsBulkDeleting(false)
    }
  }

  return {
    docToDelete,
    setDocToDelete,
    isDeleting,
    selectedRowIds,
    setSelectedRowIds,
    isBulkDeleteOpen,
    setIsBulkDeleteOpen,
    isBulkDeleting,
    handleDeleteConfirm,
    handleBulkDeleteConfirm
  }
}
