import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import apiConnector from 'src/services/api.service'

interface LoadedPdf {
  documentId: number
  url: string | null
}

/**
 * Descarga el PDF de un documento como Blob y expone una URL local para previsualizarlo.
 * Libera la URL al cerrar o cambiar de documento. `revision` fuerza a volver a descargarlo
 * (por ejemplo, después de firmarlo: el archivo cambia pero el documento es el mismo).
 */
export const useDocumentPdfBlob = (documentId: number | null | undefined, enabled: boolean, revision = 0) => {
  const [loaded, setLoaded] = useState<LoadedPdf | null>(null)

  useEffect(() => {
    if (!enabled || !documentId) return

    let currentUrl: string | null = null
    let cancelled = false

    apiConnector
      .getFileBlob(`/documents/${documentId}/file`)
      .then((blob: Blob) => {
        if (cancelled) return
        currentUrl = URL.createObjectURL(blob)
        setLoaded({ documentId, url: currentUrl })
      })
      .catch(() => {
        if (cancelled) return
        toast.error('No se pudo cargar la vista previa del PDF')
        setLoaded({ documentId, url: null })
      })

    return () => {
      cancelled = true
      if (currentUrl) URL.revokeObjectURL(currentUrl)
      setLoaded(null)
    }
  }, [documentId, enabled, revision])

  const active = Boolean(enabled && documentId)
  const current = active && loaded?.documentId === documentId ? loaded : null

  return { blobUrl: current?.url ?? null, loading: active && !current }
}
