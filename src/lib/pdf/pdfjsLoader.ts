import type * as PdfJs from 'pdfjs-dist'

let pdfjsPromise: Promise<typeof PdfJs> | null = null

/**
 * Carga PDF.js solo en el navegador (import dinámico) y configura su worker una única vez.
 * El worker es un módulo ES que el bundler resuelve con `new URL(..., import.meta.url)`.
 */
export const loadPdfjs = (): Promise<typeof PdfJs> => {
  if (!pdfjsPromise) {
    pdfjsPromise = import('pdfjs-dist').then(pdfjs => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

      return pdfjs
    })
  }

  return pdfjsPromise
}

export type PdfDocumentProxy = PdfJs.PDFDocumentProxy
