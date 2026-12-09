import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Tab from '@mui/material/Tab'
import Typography from '@mui/material/Typography'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import StatusChip from 'src/components/common/StatusChip'
import { useDocumentDetail } from 'src/hooks/useDocumentDetail'
import { useDocumentPdfBlob } from 'src/hooks/useDocumentPdfBlob'
import apiConnector from 'src/services/api.service'
import { DocumentItem } from 'src/types/apps/documentTypes'
import DocumentExtractedDataPanel from './DocumentExtractedDataPanel'
import DocumentRawTextPanel from './DocumentRawTextPanel'

export type PdfViewerTab = 'pdf' | 'extracted' | 'ocr'

interface PdfViewerModalProps {
  open: boolean
  document: DocumentItem | null
  initialTab?: PdfViewerTab
  onClose: () => void
  onReprocess?: (doc: DocumentItem) => void
  reprocessing?: boolean
}

/** Visor de un documento: PDF embebido, ficha con datos extraídos y texto completo. */
export const PdfViewerModal = ({
  open,
  document: doc,
  initialTab = 'pdf',
  onClose,
  onReprocess,
  reprocessing = false
}: PdfViewerModalProps) => {
  const [activeTab, setActiveTab] = useState<PdfViewerTab>(initialTab)
  const [downloading, setDownloading] = useState(false)
  const activeDoc = useDocumentDetail(doc, open)
  const { blobUrl, loading: loadingPdf } = useDocumentPdfBlob(doc?.id, open)

  // Al abrir (o cambiar de documento o de pestaña inicial) se muestra la pestaña pedida (ajuste durante el render).
  const openKey = open ? `${doc?.id ?? ''}|${initialTab}` : null
  const [previousOpenKey, setPreviousOpenKey] = useState(openKey)
  if (openKey !== previousOpenKey) {
    setPreviousOpenKey(openKey)
    if (openKey) setActiveTab(initialTab)
  }

  const handleDownload = async () => {
    if (!activeDoc) return
    setDownloading(true)
    try {
      await apiConnector.downloadFile(`/documents/${activeDoc.id}/file`, activeDoc.originalName, { download: '1' })
    } catch {
      toast.error('No se pudo descargar el documento')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth='lg'
      slotProps={{ paper: { sx: { height: '86vh', display: 'flex', flexDirection: 'column' } } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, overflow: 'hidden' }}>
          <Icon icon='tabler:file-text' fontSize={28} />
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant='h6' noWrap sx={{ fontWeight: 600 }}>
              {activeDoc?.title || activeDoc?.originalName || 'Documento PDF'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
              {activeDoc && <StatusChip status={activeDoc.status} />}
              {activeDoc && <StatusChip status={activeDoc.source} />}
              <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                SHA-256: {activeDoc?.fileHash ? `${activeDoc.fileHash.substring(0, 16)}...` : '—'}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            size='small'
            variant='outlined'
            disabled={downloading}
            startIcon={downloading ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:download' />}
            onClick={handleDownload}
          >
            Descargar
          </Button>
          <IconButton size='small' aria-label='Cerrar' onClick={onClose}>
            <Icon icon='tabler:x' />
          </IconButton>
        </Box>
      </DialogTitle>

      <TabContext value={activeTab}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 6 }}>
          <TabList onChange={(_, value) => setActiveTab(value)}>
            <Tab label='Visualizador PDF' value='pdf' icon={<Icon icon='tabler:eye' />} iconPosition='start' />
            <Tab label='Ficha' value='extracted' icon={<Icon icon='tabler:file-text' />} iconPosition='start' />
            <Tab label='Texto completo' value='ocr' icon={<Icon icon='tabler:align-justified' />} iconPosition='start' />
          </TabList>
        </Box>

        <DialogContent sx={{ p: 2, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <TabPanel value='pdf' sx={{ p: 0, flex: 1, height: '100%', display: 'flex' }}>
            {loadingPdf && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <CircularProgress />
              </Box>
            )}
            {!loadingPdf && blobUrl && (
              <Box
                component='iframe'
                src={blobUrl}
                title='Vista previa PDF'
                sx={{ width: '100%', height: '100%', border: 'none', borderRadius: 1 }}
              />
            )}
            {!loadingPdf && !blobUrl && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1 }}>
                <Typography color='text.secondary'>No hay vista previa disponible</Typography>
              </Box>
            )}
          </TabPanel>

          <TabPanel value='extracted' sx={{ p: 3, flex: 1, overflow: 'auto' }}>
            {activeDoc && (
              <DocumentExtractedDataPanel document={activeDoc} onReprocess={onReprocess} reprocessing={reprocessing} />
            )}
          </TabPanel>

          <TabPanel value='ocr' sx={{ p: 3, flex: 1, overflow: 'auto' }}>
            <DocumentRawTextPanel rawText={activeDoc?.rawText} />
          </TabPanel>
        </DialogContent>
      </TabContext>

      <DialogActions sx={{ px: 4, py: 2 }}>
        <Button onClick={onClose} variant='contained'>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PdfViewerModal
