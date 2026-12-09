import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/types/apps/documentTypes'

interface DocumentExtractedDataPanelProps {
  document: DocumentItem
  onReprocess?: (doc: DocumentItem) => void
  reprocessing?: boolean
}

const ENGINE_LABELS: Record<string, string> = {
  gemini_vision: 'IA visual',
  gemini_text: 'IA sobre texto',
  native_text: 'Texto nativo',
  python_ocr: 'OCR',
  python_tesseract_ocr: 'OCR',
  python_pymupdf_native: 'Texto nativo'
}

const formatKeyLabel = (key: string) =>
  key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim()

const formatValue = (value: unknown): string => {
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (value !== null && typeof value === 'object') return JSON.stringify(value)

  return String(value ?? '')
}

const MetadataFieldCard = ({ label, value }: { label: string; value?: unknown }) => {
  const text = formatValue(value).trim()
  if (!text) return null

  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Box sx={{ p: 2.5, borderRadius: 1.5, border: 1, borderColor: 'divider', height: '100%' }}>
        <Typography variant='caption' sx={{ color: 'text.disabled', fontWeight: 600 }}>
          {label.toUpperCase()}
        </Typography>
        <Typography variant='body2' sx={{ mt: 0.5, fontWeight: 600, wordBreak: 'break-word' }}>
          {text}
        </Typography>
      </Box>
    </Grid>
  )
}

/** Vista de solo lectura del resultado de la extracción OCR/IA de un documento. */
export const DocumentExtractedDataPanel = ({
  document: doc,
  onReprocess,
  reprocessing = false
}: DocumentExtractedDataPanelProps) => {
  if (doc.status === 'PENDING' || doc.status === 'PROCESSING') {
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <Icon icon='tabler:sparkles' fontSize={48} />
        <Typography variant='h6' sx={{ mt: 2 }}>
          Extracción en curso
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1, maxWidth: 460, mx: 'auto' }}>
          El documento está siendo analizado. En unos instantes verás su clasificación, resumen y datos clave.
        </Typography>
      </Box>
    )
  }

  const dataEntries = Object.entries(doc.extractedData || {})
  const tags = Array.isArray(doc.tags) ? doc.tags : []

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {doc.errorMessage && <Alert severity='error'>{doc.errorMessage}</Alert>}

      <Box
        sx={{
          p: 3,
          borderRadius: 1.5,
          backgroundColor: 'action.hover',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 2
        }}
      >
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', mb: 1 }}>
            {doc.documentType && (
              <Chip label={formatKeyLabel(doc.documentType)} color='primary' size='small' sx={{ fontWeight: 600 }} />
            )}
            {doc.extractionEngine && (
              <Chip label={ENGINE_LABELS[doc.extractionEngine] || doc.extractionEngine} variant='outlined' size='small' />
            )}
            {typeof doc.aiConfidence === 'number' && (
              <Chip
                label={`Confianza ${Math.round(doc.aiConfidence * 100)}%`}
                color={doc.aiConfidence >= 0.8 ? 'success' : 'warning'}
                variant='outlined'
                size='small'
              />
            )}
            {doc.pageCount ? <Chip label={`${doc.pageCount} pág.`} variant='outlined' size='small' /> : null}
          </Box>
          {doc.title && (
            <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
              {doc.title}
            </Typography>
          )}
          <Typography variant='body2' sx={{ color: 'text.primary' }}>
            {doc.summary || 'Documento procesado sin resumen descriptivo.'}
          </Typography>
        </Box>

        {onReprocess && (
          <Button
            size='small'
            variant='outlined'
            disabled={reprocessing}
            startIcon={<Icon icon='tabler:refresh' />}
            onClick={() => onReprocess(doc)}
          >
            {reprocessing ? 'Reprocesando...' : 'Reprocesar'}
          </Button>
        )}
      </Box>

      <Grid container spacing={2}>
        <MetadataFieldCard label='Fecha del documento' value={doc.documentDate} />
        {dataEntries.map(([key, value]) => (
          <MetadataFieldCard key={key} label={formatKeyLabel(key)} value={value} />
        ))}
      </Grid>

      {tags.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {tags.map(tag => (
            <Chip key={tag} size='small' label={`#${tag}`} color='secondary' variant='outlined' />
          ))}
        </Box>
      )}
    </Box>
  )
}

export default DocumentExtractedDataPanel
