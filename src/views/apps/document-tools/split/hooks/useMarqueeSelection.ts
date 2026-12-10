import React, { useEffect, useRef, useState } from 'react'
import {
  autoScrollSpeed,
  Box,
  boxFromPoints,
  hasMovedBeyond,
  mergeMarqueeSelection,
  PageBox,
  pagesInsideBox,
  Point
} from '../pageMarqueeGeometry'

/** Movimiento mínimo (px) para que el gesto cuente como arrastre y no como clic. */
const DRAG_THRESHOLD = 5

interface DragState {
  start: Point
  pointer: Point
  additive: boolean
  base: number[]
  active: boolean
  tiles: PageBox[]
  origin: Point
  lastKey: string
}

/** Las hojas se marcan con `data-page`; los controles con `data-marquee-ignore` no inician el arrastre. */
const measureTiles = (container: HTMLElement): PageBox[] =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-page]')).map(element => {
    const rect = element.getBoundingClientRect()

    return {
      page: Number(element.dataset.page),
      box: { left: rect.left + scrollX, top: rect.top + scrollY, right: rect.right + scrollX, bottom: rect.bottom + scrollY }
    }
  })

/**
 * Selección de hojas arrastrando el mouse: dibuja un rectángulo y selecciona las hojas que toca.
 * Sin teclas reemplaza la selección; con Ctrl (⌘ en Mac) la suma. Cerca del borde, la página se desplaza sola.
 */
export const useMarqueeSelection = (selected: number[], onChange: (pages: number[]) => void) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const frameRef = useRef<number | null>(null)
  const suppressClickRef = useRef(false)
  const listenersRef = useRef<{ move: (e: PointerEvent) => void; end: () => void } | null>(null)
  const latest = useRef({ selected, onChange })
  const [marquee, setMarquee] = useState<Box | null>(null)

  useEffect(() => {
    latest.current = { selected, onChange }
  })

  const tick = () => {
    const drag = dragRef.current
    if (!drag?.active) return
    const speed = autoScrollSpeed(drag.pointer.y, innerHeight)
    if (speed) scrollBy(0, speed)

    const box = boxFromPoints(drag.start, { x: drag.pointer.x + scrollX, y: drag.pointer.y + scrollY })
    const pages = mergeMarqueeSelection(drag.base, pagesInsideBox(box, drag.tiles), drag.additive)
    const key = pages.join(',')
    if (key !== drag.lastKey) {
      drag.lastKey = key
      latest.current.onChange(pages)
    }
    const { x, y } = drag.origin
    setMarquee({ left: box.left - x, top: box.top - y, right: box.right - x, bottom: box.bottom - y })
    frameRef.current = requestAnimationFrame(tick)
  }

  const stop = () => {
    if (listenersRef.current) {
      removeEventListener('pointermove', listenersRef.current.move)
      removeEventListener('pointerup', listenersRef.current.end)
      removeEventListener('pointercancel', listenersRef.current.end)
      listenersRef.current = null
    }
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    dragRef.current = null
    setMarquee(null)
  }

  const activate = (drag: DragState, container: HTMLElement) => {
    const rect = container.getBoundingClientRect()
    drag.active = true
    drag.tiles = measureTiles(container)
    drag.origin = { x: rect.left + scrollX, y: rect.top + scrollY }
    getSelection()?.removeAllRanges()
    frameRef.current = requestAnimationFrame(tick)
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    // En pantallas táctiles el arrastre desplaza la página: la selección sigue siendo con toques.
    if (event.button !== 0 || event.pointerType === 'touch') return
    if ((event.target as HTMLElement).closest('[data-marquee-ignore]')) return
    const container = containerRef.current
    if (!container) return

    stop()
    const client = { x: event.clientX, y: event.clientY }
    const drag: DragState = {
      start: { x: client.x + scrollX, y: client.y + scrollY },
      pointer: client,
      additive: event.ctrlKey || event.metaKey,
      base: latest.current.selected,
      active: false,
      tiles: [],
      origin: { x: 0, y: 0 },
      lastKey: latest.current.selected.join(',')
    }
    dragRef.current = drag

    const move = (moveEvent: PointerEvent) => {
      drag.pointer = { x: moveEvent.clientX, y: moveEvent.clientY }
      if (!drag.active && hasMovedBeyond(client, drag.pointer, DRAG_THRESHOLD)) activate(drag, container)
    }
    const end = () => {
      // Al soltar sobre una hoja, el navegador dispara un clic: se ignora para no alterar lo seleccionado.
      if (drag.active) {
        suppressClickRef.current = true
        setTimeout(() => (suppressClickRef.current = false), 0)
      }
      stop()
    }
    listenersRef.current = { move, end }
    addEventListener('pointermove', move)
    addEventListener('pointerup', end)
    addEventListener('pointercancel', end)
  }

  const onClickCapture = (event: React.MouseEvent) => {
    if (!suppressClickRef.current) return
    suppressClickRef.current = false
    event.stopPropagation()
    event.preventDefault()
  }

  useEffect(() => stop, [])

  return { containerRef, marquee, dragging: marquee !== null, onPointerDown, onClickCapture }
}
