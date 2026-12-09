import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { fetchDocumentById } from 'src/store/apps/documents'
import { DocumentItem } from 'src/types/apps/documentTypes'

/** Abre un documento adjunto en el visor de PDF (carga la ficha completa del documento). */
export const useAttachedDocumentViewer = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [document, setDocument] = useState<DocumentItem | null>(null)

  const open = async (documentId: number) => {
    try {
      const result = await dispatch(fetchDocumentById(documentId)).unwrap()
      setDocument(result as DocumentItem)
    } catch {
      toast.error('No se pudo abrir el documento')
    }
  }

  return { document, open, close: () => setDocument(null) }
}
