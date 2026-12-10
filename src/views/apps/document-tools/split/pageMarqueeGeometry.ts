/**
 * Geometría pura del rectángulo de selección de hojas (todas las coordenadas en píxeles del documento,
 * es decir, independientes del scroll).
 */

export interface Point {
  x: number
  y: number
}

export interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

export interface PageBox {
  page: number
  box: Box
}

/** Rectángulo entre dos esquinas cualesquiera (se puede arrastrar en cualquier dirección). */
export const boxFromPoints = (start: Point, end: Point): Box => ({
  left: Math.min(start.x, end.x),
  top: Math.min(start.y, end.y),
  right: Math.max(start.x, end.x),
  bottom: Math.max(start.y, end.y)
})

export const boxesIntersect = (a: Box, b: Box): boolean =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

/** Hojas tocadas por el rectángulo, en orden ascendente. */
export const pagesInsideBox = (marquee: Box, pages: PageBox[]): number[] =>
  pages
    .filter(item => boxesIntersect(marquee, item.box))
    .map(item => item.page)
    .sort((a, b) => a - b)

/** Selección resultante: reemplaza la anterior o se suma a ella (Ctrl / ⌘). */
export const mergeMarqueeSelection = (base: number[], hits: number[], additive: boolean): number[] =>
  additive ? [...new Set([...base, ...hits])].sort((a, b) => a - b) : hits

export const hasMovedBeyond = (start: Point, end: Point, threshold: number): boolean =>
  Math.abs(end.x - start.x) > threshold || Math.abs(end.y - start.y) > threshold

/** Distancia al borde de la ventana desde la que se desplaza sola la página. */
const AUTO_SCROLL_EDGE = 60
const AUTO_SCROLL_MAX_SPEED = 18

/** Desplazamiento vertical por cuadro (negativo = hacia arriba): más rápido cuanto más cerca del borde. */
export const autoScrollSpeed = (clientY: number, viewportHeight: number): number => {
  if (clientY < AUTO_SCROLL_EDGE) return -AUTO_SCROLL_MAX_SPEED * (1 - Math.max(clientY, 0) / AUTO_SCROLL_EDGE)
  const distanceToBottom = viewportHeight - clientY
  if (distanceToBottom < AUTO_SCROLL_EDGE) return AUTO_SCROLL_MAX_SPEED * (1 - Math.max(distanceToBottom, 0) / AUTO_SCROLL_EDGE)

  return 0
}
