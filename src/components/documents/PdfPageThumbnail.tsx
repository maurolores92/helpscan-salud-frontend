import React, { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'

interface PdfPageThumbnailProps {
  pdf: PdfDocumentProxy
  pageNumber: number
  width?: number
}

/**
 * Miniatura de una hoja de un PDF ya abierto con PDF.js.
 * Solo se dibuja cuando entra en pantalla, para que lotes de cientos de hojas no bloqueen el navegador.
 */
const PdfPageThumbnail = ({ pdf, pageNumber, width = 150 }: PdfPageThumbnailProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(false)
  const [renderedKey, setRenderedKey] = useState<string | null>(null)
  const renderKey = `${pageNumber}-${width}`

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new IntersectionObserver(entries => entries.some(entry => entry.isIntersecting) && setVisible(true), {
      rootMargin: '400px'
    })
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!visible || !canvas) return

    let cancelled = false
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null
    pdf
      .getPage(pageNumber)
      .then(page => {
        if (cancelled) return
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        renderTask = page.render({ canvas, viewport })

        return renderTask.promise
      })
      .then(() => !cancelled && setRenderedKey(renderKey))
      .catch(() => undefined)

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [visible, pdf, pageNumber, width, renderKey])

  return (
    <Box ref={containerRef} sx={{ position: 'relative', width, minHeight: Math.round(width * 1.3), bgcolor: 'background.paper' }}>
      {renderedKey !== renderKey && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={20} />
        </Box>
      )}
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto' }} aria-label={`Hoja ${pageNumber}`} />
    </Box>
  )
}

export default PdfPageThumbnail
