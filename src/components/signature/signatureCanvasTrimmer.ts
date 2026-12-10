const TRIM_PADDING = 8

interface InkBounds {
  left: number
  top: number
  right: number
  bottom: number
}

/** Recorre los píxeles y devuelve el rectángulo que contiene trazo (alfa > 0), o null si está vacío. */
const findInkBounds = (pixels: Uint8ClampedArray, width: number, height: number): InkBounds | null => {
  let left = width
  let top = height
  let right = -1
  let bottom = -1

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] === 0) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  }

  return right < 0 ? null : { left, top, right, bottom }
}

/**
 * PNG con fondo transparente recortado al trazo de la firma, para que al estamparla
 * en un documento el recuadro coincida con lo dibujado y no con el lienzo entero.
 */
export const toTrimmedSignatureDataUrl = (source: HTMLCanvasElement): string | null => {
  const context = source.getContext('2d')
  if (!context) return null

  const { width, height } = source
  const bounds = findInkBounds(context.getImageData(0, 0, width, height).data, width, height)
  if (!bounds) return null

  const left = Math.max(0, bounds.left - TRIM_PADDING)
  const top = Math.max(0, bounds.top - TRIM_PADDING)
  const cropWidth = Math.min(width, bounds.right + TRIM_PADDING + 1) - left
  const cropHeight = Math.min(height, bounds.bottom + TRIM_PADDING + 1) - top

  const target = document.createElement('canvas')
  target.width = cropWidth
  target.height = cropHeight
  target.getContext('2d')?.drawImage(source, left, top, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight)

  return target.toDataURL('image/png')
}
