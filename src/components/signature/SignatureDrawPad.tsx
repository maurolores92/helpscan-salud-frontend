import { useEffect, useRef, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import SignatureCanvas from 'react-signature-canvas'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { toTrimmedSignatureDataUrl } from './signatureCanvasTrimmer'

interface SignatureDrawPadProps {
  saving?: boolean
  height?: number
  saveLabel?: string
  onSave: (pngDataUrl: string) => void
  onCancel: () => void
}

/** Lienzo para dibujar la firma con mouse, dedo o lápiz; entrega un PNG transparente recortado al trazo. */
const SignatureDrawPad = ({ saving = false, height = 240, saveLabel = 'Guardar', onSave, onCancel }: SignatureDrawPadProps) => {
  const canvasRef = useRef<SignatureCanvas>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [canvasWidth, setCanvasWidth] = useState(600)

  // El ancho real del lienzo debe coincidir con el visible para que el trazo no se desfase
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width)
      if (width > 0) setCanvasWidth(width)
    })
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  const handleSave = () => {
    const canvas = canvasRef.current
    const dataUrl = canvas && !canvas.isEmpty() ? toTrimmedSignatureDataUrl(canvas.getCanvas()) : null
    if (!dataUrl) {
      toast.error('Dibujá tu firma dentro del recuadro')

      return
    }
    onSave(dataUrl)
  }

  return (
    <Box>
      <Box
        ref={containerRef}
        sx={{
          border: '1.5px dashed',
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden',
          mb: 1.5,
          bgcolor: '#ffffff',
          touchAction: 'none'
        }}
      >
        <SignatureCanvas
          ref={canvasRef}
          penColor='black'
          canvasProps={{
            width: canvasWidth,
            height,
            style: { width: '100%', height, cursor: 'crosshair', display: 'block', touchAction: 'none' }
          }}
        />
      </Box>

      <Typography
        variant='caption'
        sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 4 }}
      >
        <Icon icon='tabler:hand-finger' fontSize='0.95rem' />
        Firmá dentro del recuadro con el mouse, el dedo o un lápiz
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button
          variant='outlined'
          color='secondary'
          size='small'
          startIcon={<Icon icon='tabler:eraser' />}
          onClick={() => canvasRef.current?.clear()}
        >
          Limpiar
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant='outlined' color='secondary' size='small' disabled={saving} onClick={onCancel}>
            Cancelar
          </Button>
          <Button
            variant='contained'
            size='small'
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:check' />}
            onClick={handleSave}
          >
            {saving ? 'Guardando...' : saveLabel}
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

export default SignatureDrawPad
