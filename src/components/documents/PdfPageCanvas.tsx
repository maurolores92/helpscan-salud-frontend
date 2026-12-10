import React, { ReactNode, useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'

interface PdfPageCanvasProps {
  pdf: PdfDocumentProxy
  pageNumber: number
  /** Ancho visible en píxeles CSS. */
  width: number
  /** Capa superpuesta a la hoja (ocupa exactamente su superficie), por ejemplo para ubicar una firma. */
  children?: ReactNode
}

/**
 * Hoja de un PDF ya abierto con PDF.js, dibujada en alta resolución (respeta la densidad de
 * píxeles de la pantalla). Pensada para vistas ampliadas; para grillas usar `PdfPageThumbnail`.
 */
const PdfPageCanvas = ({ pdf, pageNumber, width, children }: PdfPageCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [renderedKey, setRenderedKey] = useState<string | null>(null)
  const [height, setHeight] = useState(Math.round(width * 1.3))
  const renderKey = `${pageNumber}-${width}`

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 3)
    pdf
      .getPage(pageNumber)
      .then(page => {
        if (cancelled) return
        const scale = width / page.getViewport({ scale: 1 }).width
        const viewport = page.getViewport({ scale: scale * pixelRatio })
        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)
        setHeight(Math.round(viewport.height / pixelRatio))
        renderTask = page.render({ canvas, viewport })

        return renderTask.promise
      })
      .then(() => !cancelled && setRenderedKey(renderKey))
      .catch(() => undefined)

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [pdf, pageNumber, width, renderKey])

  return (
    <Box sx={{ position: 'relative', width, minHeight: height, bgcolor: 'common.white', boxShadow: 3, mx: 'auto' }}>
      {renderedKey !== renderKey && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CircularProgress size={28} />
        </Box>
      )}
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: 'auto' }} aria-label={`Hoja ${pageNumber}`} />
      {renderedKey === renderKey && children}
    </Box>
  )
}

export default PdfPageCanvas
