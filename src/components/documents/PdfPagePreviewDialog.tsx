import React, { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import PdfPageCanvas from 'src/components/documents/PdfPageCanvas'
import type { PdfPagePreviewState } from 'src/hooks/usePdfPagePreview'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'

interface PdfPagePreviewDialogProps {
  pdf: PdfDocumentProxy
  pageCount: number
  preview: PdfPagePreviewState
  /** Chips o estados junto al número de hoja (grupo asignado, firmado, etc.). */
  titleAdornment?: ReactNode
  /** Capa sobre la hoja abierta (por ejemplo, el recuadro de la firma). */
  renderPageOverlay?: (page: number) => ReactNode
  /** Acciones de la pantalla que abre el visor, entre "Anterior" y "Siguiente". */
  actions?: ReactNode
  /** Aviso sobre la hoja (instrucciones mientras se ubica la firma, por ejemplo). */
  notice?: ReactNode
  onClose?: () => void
}

const BASE_WIDTH = 720
const MOBILE_WIDTH = 320

/** Hoja de un PDF en grande, con navegación entre hojas y zoom. Cada pantalla agrega sus acciones. */
const PdfPagePreviewDialog = ({ pdf, pageCount, preview, titleAdornment, renderPageOverlay, actions, notice, onClose }: PdfPagePreviewDialogProps) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { page } = preview
  const width = Math.round((isMobile ? MOBILE_WIDTH : BASE_WIDTH) * preview.zoom)
  const handleClose = onClose ?? preview.close

  return (
    <Dialog open={page !== null} onClose={handleClose} maxWidth='md' fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant='h6' component='span'>
          Hoja {page} de {pageCount}
        </Typography>
        {titleAdornment}
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title='Alejar'>
            <span>
              <IconButton aria-label='Alejar' disabled={!preview.canZoomOut} onClick={preview.zoomOut}>
                <Icon icon='tabler:zoom-out' />
              </IconButton>
            </span>
          </Tooltip>
          <Typography variant='body2' sx={{ minWidth: 44, textAlign: 'center' }}>
            {Math.round(preview.zoom * 100)}%
          </Typography>
          <Tooltip title='Acercar'>
            <span>
              <IconButton aria-label='Acercar' disabled={!preview.canZoomIn} onClick={preview.zoomIn}>
                <Icon icon='tabler:zoom-in' />
              </IconButton>
            </span>
          </Tooltip>
          <IconButton aria-label='Cerrar' onClick={handleClose}>
            <Icon icon='tabler:x' />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: 'action.hover', overflow: 'auto', p: 4 }}>
        {notice}
        {page !== null && (
          <PdfPageCanvas pdf={pdf} pageNumber={page} width={width}>
            {renderPageOverlay?.(page)}
          </PdfPageCanvas>
        )}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button startIcon={<Icon icon='tabler:chevron-left' />} disabled={!preview.hasPrevious} onClick={preview.previous}>
          Anterior
        </Button>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>{actions}</Box>
        <Button endIcon={<Icon icon='tabler:chevron-right' />} disabled={!preview.hasNext} onClick={preview.next}>
          Siguiente
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PdfPagePreviewDialog
