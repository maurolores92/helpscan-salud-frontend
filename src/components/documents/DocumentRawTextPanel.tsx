import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'

interface DocumentRawTextPanelProps {
  rawText?: string | null
}

/** Texto completo extraído del documento (OCR o capa nativa), con copia al portapapeles. */
const DocumentRawTextPanel = ({ rawText }: DocumentRawTextPanelProps) => {
  if (!rawText) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Icon icon='tabler:file-off' fontSize={44} />
        <Typography variant='body1' sx={{ mt: 2, color: 'text.secondary' }}>
          No hay texto extraído disponible todavía para este archivo.
        </Typography>
      </Box>
    )
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawText)
      toast.success('Texto copiado al portapapeles')
    } catch {
      toast.error('No se pudo copiar el texto')
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant='subtitle2' sx={{ color: 'text.secondary' }}>
          Texto indexado para búsqueda ({rawText.length} caracteres)
        </Typography>
        <Button size='small' variant='outlined' startIcon={<Icon icon='tabler:copy' />} onClick={handleCopy}>
          Copiar texto
        </Button>
      </Box>
      <Box
        component='pre'
        sx={{
          p: 3,
          m: 0,
          backgroundColor: 'action.hover',
          borderRadius: 1.5,
          fontFamily: 'monospace',
          fontSize: '0.82rem',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word'
        }}
      >
        {rawText}
      </Box>
    </Box>
  )
}

export default DocumentRawTextPanel
