import type { SignatureBox } from 'src/types/apps/documentSignatureTypes'

/** Parte inferior del recuadro reservada a la leyenda: debe coincidir con `CAPTION_BAND_RATIO` del backend. */
export const CAPTION_BAND_RATIO = 0.26

const DEFAULT_WIDTH = 0.3
const MIN_WIDTH = 0.08

export interface LayerSize {
  width: number
  height: number
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Alto (en proporción de la hoja) que mantiene la imagen sin deformar más la banda de la leyenda. */
const heightForWidth = (width: number, imageAspect: number, layer: LayerSize): number =>
  (width * layer.width) / imageAspect / (1 - CAPTION_BAND_RATIO) / layer.height

/** Mantiene el recuadro dentro de la hoja. */
export const clampBox = (box: SignatureBox): SignatureBox => ({
  ...box,
  x: clamp(box.x, 0, 1 - box.width),
  y: clamp(box.y, 0, 1 - box.height)
})

/** Recuadro nuevo centrado en el punto donde el usuario hizo clic. */
export const createBoxAt = (u: number, v: number, imageAspect: number, layer: LayerSize): SignatureBox => {
  const width = DEFAULT_WIDTH
  const height = Math.min(heightForWidth(width, imageAspect, layer), 1)

  return clampBox({ x: u - width / 2, y: v - height / 2, width, height })
}

export const moveBox = (box: SignatureBox, deltaU: number, deltaV: number): SignatureBox =>
  clampBox({ ...box, x: box.x + deltaU, y: box.y + deltaV })

/** Cambia el ancho desde la esquina inferior derecha, conservando la proporción y sin salir de la hoja. */
export const resizeBox = (box: SignatureBox, width: number, imageAspect: number, layer: LayerSize): SignatureBox => {
  const maxByHeight = ((1 - box.y) * layer.height * imageAspect * (1 - CAPTION_BAND_RATIO)) / layer.width
  const nextWidth = clamp(width, MIN_WIDTH, Math.min(1 - box.x, maxByHeight))

  return { ...box, width: nextWidth, height: heightForWidth(nextWidth, imageAspect, layer) }
}
