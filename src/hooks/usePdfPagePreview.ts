import { useEffect, useState } from 'react'

export const PREVIEW_ZOOM_LEVELS = [1, 1.5, 2] as const

/** Hoja abierta en grande: navegación anterior / siguiente (también con ← →) y nivel de zoom. */
export const usePdfPagePreview = (pageCount: number) => {
  const [page, setPage] = useState<number | null>(null)
  const [zoomIndex, setZoomIndex] = useState(0)

  // Si el PDF todavía está cargando (pageCount 0) se abre en la hoja pedida y se ajusta al cargar.
  const goTo = (target: number) => setPage(Math.min(Math.max(target, 1), Math.max(pageCount, 1)))
  const previous = () => page !== null && goTo(page - 1)
  const next = () => page !== null && goTo(page + 1)

  useEffect(() => {
    if (page === null) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') setPage(current => (current !== null && current > 1 ? current - 1 : current))
      if (event.key === 'ArrowRight') setPage(current => (current !== null && current < pageCount ? current + 1 : current))
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [page, pageCount])

  return {
    page,
    open: goTo,
    close: () => setPage(null),
    previous,
    next,
    hasPrevious: page !== null && page > 1,
    hasNext: page !== null && page < pageCount,
    zoom: PREVIEW_ZOOM_LEVELS[zoomIndex],
    canZoomIn: zoomIndex < PREVIEW_ZOOM_LEVELS.length - 1,
    canZoomOut: zoomIndex > 0,
    zoomIn: () => setZoomIndex(current => Math.min(current + 1, PREVIEW_ZOOM_LEVELS.length - 1)),
    zoomOut: () => setZoomIndex(current => Math.max(current - 1, 0))
  }
}

export type PdfPagePreviewState = ReturnType<typeof usePdfPagePreview>
