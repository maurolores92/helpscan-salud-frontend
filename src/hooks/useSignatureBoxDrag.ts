import { PointerEvent as ReactPointerEvent, RefObject, useRef } from 'react'
import { LayerSize, moveBox, resizeBox } from 'src/components/signature/signatureBoxGeometry'
import type { SignatureBox } from 'src/types/apps/documentSignatureTypes'

type DragMode = 'move' | 'resize'

interface DragStart {
  mode: DragMode
  pointerX: number
  pointerY: number
  box: SignatureBox
}

interface UseSignatureBoxDragParams {
  layerRef: RefObject<HTMLElement | null>
  box: SignatureBox
  imageAspect: number
  onChange: (box: SignatureBox) => void
}

const measure = (element: HTMLElement | null): LayerSize | null => {
  const rect = element?.getBoundingClientRect()

  return rect && rect.width > 0 && rect.height > 0 ? { width: rect.width, height: rect.height } : null
}

/** Arrastrar el recuadro de la firma (mover) o su esquina (redimensionar), con mouse, dedo o lápiz. */
export const useSignatureBoxDrag = ({ layerRef, box, imageAspect, onChange }: UseSignatureBoxDragParams) => {
  const dragRef = useRef<DragStart | null>(null)

  const begin = (mode: DragMode, event: ReactPointerEvent<HTMLElement>) => {
    event.stopPropagation()
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { mode, pointerX: event.clientX, pointerY: event.clientY, box }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    const layer = measure(layerRef.current)
    if (!drag || !layer) return

    const deltaU = (event.clientX - drag.pointerX) / layer.width
    const deltaV = (event.clientY - drag.pointerY) / layer.height
    onChange(
      drag.mode === 'move'
        ? moveBox(drag.box, deltaU, deltaV)
        : resizeBox(drag.box, drag.box.width + deltaU, imageAspect, layer)
    )
  }

  const handlePointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragRef.current) return
    event.stopPropagation()
    dragRef.current = null
  }

  const dragHandlers = { onPointerMove: handlePointerMove, onPointerUp: handlePointerUp, onPointerCancel: handlePointerUp }

  return {
    moveHandlers: { onPointerDown: (event: ReactPointerEvent<HTMLElement>) => begin('move', event), ...dragHandlers },
    resizeHandlers: { onPointerDown: (event: ReactPointerEvent<HTMLElement>) => begin('resize', event), ...dragHandlers }
  }
}
