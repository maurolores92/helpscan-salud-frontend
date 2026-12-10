import Box from '@mui/material/Box'
import { CAPTION_BAND_RATIO } from './signatureBoxGeometry'

interface SignatureStampPreviewProps {
  signature: string
  captionLines: [string, string]
  /** Alto del recuadro en píxeles, para escalar la leyenda igual que en el PDF. */
  heightPx: number
}

/** Cómo va a quedar la firma estampada: la imagen arriba y la leyenda de dos líneas abajo. */
const SignatureStampPreview = ({ signature, captionLines, heightPx }: SignatureStampPreviewProps) => {
  const lineHeight = (heightPx * CAPTION_BAND_RATIO) / 2

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', pointerEvents: 'none' }}>
      <Box
        component='img'
        src={signature}
        alt='Firma'
        draggable={false}
        sx={{ flex: `0 0 ${(1 - CAPTION_BAND_RATIO) * 100}%`, minHeight: 0, width: '100%', objectFit: 'contain' }}
      />
      {captionLines.map(line => (
        <Box
          key={line}
          sx={{
            height: lineHeight,
            lineHeight: `${lineHeight}px`,
            fontSize: Math.max(lineHeight * 0.75, 4),
            fontFamily: 'Helvetica, Arial, sans-serif',
            color: 'rgb(51, 51, 51)',
            whiteSpace: 'nowrap',
            overflow: 'hidden'
          }}
        >
          {line}
        </Box>
      ))}
    </Box>
  )
}

export default SignatureStampPreview
