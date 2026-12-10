import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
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
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'
import type { PagePreviewState } from './hooks/usePagePreview'
import type { PageGroupInfo } from './hooks/usePageGroupLookup'

interface SplitPagePreviewDialogProps {
  pdf: PdfDocumentProxy
  pageCount: number
  preview: PagePreviewState
  getPageGroup: (page: number) => PageGroupInfo
  isSelected: (page: number) => boolean
  isDiscarded: (page: number) => boolean
  onToggleSelect: (page: number) => void
  onDiscard: (page: number) => void
  onRestore: (page: number) => void
}

const BASE_WIDTH = 720
const MOBILE_WIDTH = 320

/** Hoja ampliada del lote, con navegación entre hojas, zoom, selección y descarte. */
const SplitPagePreviewDialog = ({ pdf, pageCount, preview, getPageGroup, ...props }: SplitPagePreviewDialogProps) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { page } = preview
  const group = page !== null ? getPageGroup(page) : null
  const selected = page !== null && props.isSelected(page)
  const discarded = page !== null && props.isDiscarded(page)
  const width = Math.round((isMobile ? MOBILE_WIDTH : BASE_WIDTH) * preview.zoom)

  return (
    <Dialog open={page !== null} onClose={preview.close} maxWidth='md' fullWidth fullScreen={isMobile}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Typography variant='h6' component='span'>
          Hoja {page} de {pageCount}
        </Typography>
        <Chip
          size='small'
          label={discarded ? 'Descartada' : (group?.label ?? 'Sin asignar')}
          sx={group?.color && !discarded ? { bgcolor: group.color, color: 'common.white' } : undefined}
        />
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
          <IconButton aria-label='Cerrar' onClick={preview.close}>
            <Icon icon='tabler:x' />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: 'action.hover', overflow: 'auto', p: 4 }}>
        {page !== null && <PdfPageCanvas pdf={pdf} pageNumber={page} width={width} />}
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button startIcon={<Icon icon='tabler:chevron-left' />} disabled={!preview.hasPrevious} onClick={preview.previous}>
          Anterior
        </Button>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
          <Button
            variant={selected ? 'outlined' : 'contained'}
            startIcon={<Icon icon={selected ? 'tabler:square-check' : 'tabler:square'} />}
            onClick={() => page !== null && props.onToggleSelect(page)}
          >
            {selected ? 'Quitar de la selección' : 'Seleccionar hoja'}
          </Button>
          {discarded ? (
            <Button startIcon={<Icon icon='tabler:restore' />} onClick={() => page !== null && props.onRestore(page)}>
              Restaurar
            </Button>
          ) : (
            <Button color='error' startIcon={<Icon icon='tabler:trash' />} onClick={() => page !== null && props.onDiscard(page)}>
              Descartar
            </Button>
          )}
        </Box>
        <Button endIcon={<Icon icon='tabler:chevron-right' />} disabled={!preview.hasNext} onClick={preview.next}>
          Siguiente
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default SplitPagePreviewDialog
