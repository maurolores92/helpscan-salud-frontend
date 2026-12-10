import { useEffect, useState } from 'react'
import { useDocumentPdfBlob } from 'src/hooks/useDocumentPdfBlob'
import { loadPdfjs, PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'

interface LoadedPdf {
  url: string
  pdf: PdfDocumentProxy | null
  error: string | null
}

/** Descarga el PDF de un documento y lo abre con PDF.js para renderizar sus hojas (`revision` lo vuelve a descargar). */
export const usePdfDocumentProxy = (documentId: number | null, revision = 0) => {
  const { blobUrl, loading: loadingBlob } = useDocumentPdfBlob(documentId, Boolean(documentId), revision)
  const [loaded, setLoaded] = useState<LoadedPdf | null>(null)

  useEffect(() => {
    if (!blobUrl) return

    let cancelled = false
    let loadingTask: { destroy: () => Promise<void> } | null = null
    loadPdfjs()
      .then(pdfjs => {
        const task = pdfjs.getDocument({ url: blobUrl })
        loadingTask = task

        return task.promise
      })
      .then(pdf => !cancelled && setLoaded({ url: blobUrl, pdf, error: null }))
      .catch(() => !cancelled && setLoaded({ url: blobUrl, pdf: null, error: 'No se pudo abrir el PDF' }))

    return () => {
      cancelled = true
      void loadingTask?.destroy()
    }
  }, [blobUrl])

  const current = loaded?.url === blobUrl ? loaded : null

  return {
    pdf: current?.pdf ?? null,
    pageCount: current?.pdf?.numPages ?? 0,
    error: current?.error ?? null,
    loading: loadingBlob || (Boolean(blobUrl) && !current)
  }
}
