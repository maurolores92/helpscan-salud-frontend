import { MouseEvent, useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Icon from 'src/@core/components/icon'
import { useSignatureBoxDrag } from 'src/hooks/useSignatureBoxDrag'
import type { SignatureBox } from 'src/types/apps/documentSignatureTypes'
import { createBoxAt, LayerSize } from './signatureBoxGeometry'
import SignatureStampPreview from './SignatureStampPreview'

interface SignaturePlacementLayerProps {
  signature: string
  imageAspect: number
  captionLines: [string, string]
  /** Recuadro en esta hoja, o null si todavía no se ubicó acá. */
  box: SignatureBox | null
  onChange: (box: SignatureBox) => void
  /** Quita la firma de esta hoja. */
  onRemove: () => void
}

interface PlacedSignatureProps extends Omit<SignaturePlacementLayerProps, 'box'> {
  box: SignatureBox
  layerRef: React.RefObject<HTMLDivElement | null>
  layerHeight: number
}

const PlacedSignature = ({ box, layerRef, layerHeight, imageAspect, onChange, onRemove, ...content }: PlacedSignatureProps) => {
  const { moveHandlers, resizeHandlers } = useSignatureBoxDrag({ layerRef, box, imageAspect, onChange })

  return (
    <Box
      {...moveHandlers}
      onClick={event => event.stopPropagation()}
      aria-label='Firma: arrastrala para moverla'
      sx={{
        position: 'absolute',
        left: `${box.x * 100}%`,
        top: `${box.y * 100}%`,
        width: `${box.width * 100}%`,
        height: `${box.height * 100}%`,
        outline: '2px dashed',
        outlineColor: 'primary.main',
        bgcolor: 'rgba(14, 124, 134, 0.06)',
        cursor: 'move',
        touchAction: 'none'
      }}
    >
      <SignatureStampPreview heightPx={box.height * layerHeight} {...content} />
      <IconButton
        size='small'
        aria-label='Quitar la firma de esta hoja'
        onPointerDown={event => event.stopPropagation()}
        onClick={event => {
          event.stopPropagation()
          onRemove()
        }}
        sx={{
          position: 'absolute',
          top: -12,
          right: -12,
          p: 0.5,
          bgcolor: 'error.main',
          color: 'common.white',
          '&:hover': { bgcolor: 'error.dark' }
        }}
      >
        <Icon icon='tabler:x' fontSize={12} />
      </IconButton>
      <Box
        {...resizeHandlers}
        aria-label='Cambiar el tamaño de la firma'
        sx={{
          position: 'absolute',
          right: -7,
          bottom: -7,
          width: 14,
          height: 14,
          borderRadius: '50%',
          bgcolor: 'primary.main',
          border: '2px solid',
          borderColor: 'common.white',
          cursor: 'nwse-resize',
          touchAction: 'none'
        }}
      />
    </Box>
  )
}

/** Capa sobre la hoja: un clic ubica la firma; después se arrastra para moverla y desde la esquina se agranda. */
const SignaturePlacementLayer = ({ box, ...props }: SignaturePlacementLayerProps) => {
  const layerRef = useRef<HTMLDivElement>(null)
  const [layerSize, setLayerSize] = useState<LayerSize | null>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return
    const observer = new ResizeObserver(([entry]) =>
      setLayerSize({ width: entry.contentRect.width, height: entry.contentRect.height })
    )
    observer.observe(layer)

    return () => observer.disconnect()
  }, [])

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const u = (event.clientX - rect.left) / rect.width
    const v = (event.clientY - rect.top) / rect.height
    props.onChange(createBoxAt(u, v, props.imageAspect, { width: rect.width, height: rect.height }))
  }

  return (
    <Box ref={layerRef} onClick={handleClick} sx={{ position: 'absolute', inset: 0, cursor: 'crosshair' }}>
      {box && layerSize && <PlacedSignature box={box} layerRef={layerRef} layerHeight={layerSize.height} {...props} />}
    </Box>
  )
}

export default SignaturePlacementLayer
