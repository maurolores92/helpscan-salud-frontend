import { useEffect, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { DocumentItem } from 'src/types/apps/documentTypes'

/**
 * Carga el detalle completo de un documento (incluye `rawText`, que el listado omite).
 * Mientras carga devuelve el documento resumido recibido por props.
 */
export const useDocumentDetail = (doc: DocumentItem | null, enabled: boolean) => {
  const [fetched, setFetched] = useState<DocumentItem | null>(null)
  const documentId = doc?.id ?? null

  useEffect(() => {
    if (!enabled || !documentId) return

    let cancelled = false
    apiConnector
      .get<DocumentItem>(`/documents/${documentId}`)
      .then(full => {
        if (!cancelled && full) setFetched(full)
      })
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [documentId, enabled])

  // El detalle cargado solo vale para el documento actual.
  return enabled && fetched && fetched.id === documentId ? fetched : doc
}
