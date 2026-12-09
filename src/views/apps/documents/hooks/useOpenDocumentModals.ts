import { useCallback, useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { fetchDocumentById } from 'src/store/apps/documents'
import { DocumentItem } from 'src/types/apps/documentTypes'

const hasChanged = (current: DocumentItem, fresh: DocumentItem) =>
  fresh.status !== current.status || fresh.processedAt !== current.processedAt || fresh.updatedAt !== current.updatedAt

/** Combina el documento abierto con su versión más reciente del listado (derivado, sin efectos). */
const withListUpdates = (opened: DocumentItem | null, listData: DocumentItem[]) => {
  if (!opened) return null
  const fresh = listData.find(item => item.id === opened.id)

  return fresh && hasChanged(opened, fresh) ? { ...opened, ...fresh } : opened
}

/**
 * Documento abierto en el visor PDF y en el modal de validación.
 * Se mantienen sincronizados con el listado y pueden refrescarse desde el backend.
 */
export const useOpenDocumentModals = (listData: DocumentItem[]) => {
  const dispatch = useDispatch<AppDispatch>()
  const [openedPreview, setPreviewDoc] = useState<DocumentItem | null>(null)
  const [openedValidating, setValidatingDoc] = useState<DocumentItem | null>(null)
  const previewDoc = useMemo(() => withListUpdates(openedPreview, listData), [openedPreview, listData])
  const validatingDoc = useMemo(() => withListUpdates(openedValidating, listData), [openedValidating, listData])

  /** Recarga desde el backend el documento abierto (si coincide con `documentId`, o cualquiera si no se indica). */
  const refreshOpenDocument = useCallback(
    async (documentId?: number) => {
      const matches = (openId?: number) => Boolean(openId) && (!documentId || documentId === openId)
      const targetId = matches(validatingDoc?.id) ? validatingDoc!.id : matches(previewDoc?.id) ? previewDoc!.id : 0
      if (!targetId) return

      try {
        const refreshed = await dispatch(fetchDocumentById(targetId)).unwrap()
        if (!refreshed) return
        if (validatingDoc?.id === targetId) setValidatingDoc(refreshed)
        if (previewDoc?.id === targetId) setPreviewDoc(refreshed)
      } catch {
        // El documento pudo haber sido eliminado: se mantiene el estado actual del modal.
      }
    },
    [dispatch, validatingDoc, previewDoc]
  )

  return { previewDoc, setPreviewDoc, validatingDoc, setValidatingDoc, refreshOpenDocument }
}
