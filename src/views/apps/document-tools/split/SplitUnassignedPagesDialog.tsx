import React from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import PdfPageThumbnail from 'src/components/documents/PdfPageThumbnail'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'
import type { UnassignedPagesPromptState } from './hooks/useUnassignedPagesPrompt'
import { formatPageRanges } from './splitGroupOperations'

/** Hasta esta cantidad se muestran las miniaturas; si son más, solo los rangos. */
const MAX_THUMBNAILS = 12

interface SplitUnassignedPagesDialogProps {
  pdf: PdfDocumentProxy | null
  state: UnassignedPagesPromptState
  onPreview: (page: number) => void
}

const pagesLabel = (count: number) => `${count} ${count === 1 ? 'hoja' : 'hojas'}`

/** Al guardar con hojas sin asignar: descartarlas o mantenerlas sin asignar. */
const SplitUnassignedPagesDialog = ({ pdf, state, onPreview }: SplitUnassignedPagesDialogProps) => {
  const { prompt, busy } = state
  const discardable = prompt?.discardable ?? []
  const usedElsewhere = prompt?.usedElsewhere ?? []
  const total = discardable.length + usedElsewhere.length

  return (
    <Dialog open={prompt !== null} onClose={busy ? undefined : state.cancel} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box component='span' sx={{ display: 'flex', color: 'warning.main' }}>
          <Icon icon='tabler:alert-triangle' />
        </Box>
        Quedan {pagesLabel(total)} sin asignar
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {discardable.length > 0 && (
          <>
            <Typography variant='body2'>
              Hojas {formatPageRanges(discardable)}. Si son hojas en blanco, separadores o duplicadas, podés descartarlas. El PDF original no se
              modifica y después las podés restaurar.
            </Typography>
            {pdf && discardable.length <= MAX_THUMBNAILS && (
              <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(84px, 1fr))' }}>
                {discardable.map(page => (
                  <ButtonBase
                    key={page}
                    onClick={() => onPreview(page)}
                    aria-label={`Ver hoja ${page} en grande`}
                    sx={{ flexDirection: 'column', border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}
                  >
                    <PdfPageThumbnail pdf={pdf} pageNumber={page} width={80} />
                    <Typography variant='caption' sx={{ py: 0.5 }}>
                      Hoja {page}
                    </Typography>
                  </ButtonBase>
                ))}
              </Box>
            )}
          </>
        )}
        {usedElsewhere.length > 0 && (
          <Alert severity='info'>
            {`${pagesLabel(usedElsewhere.length)} (${formatPageRanges(usedElsewhere)}) ya ${
              usedElsewhere.length === 1 ? 'está asociada' : 'están asociadas'
            } a otro expediente o a un documento generado: no se descartan.`}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ flexWrap: 'wrap', gap: 2 }}>
        <Button color='secondary' disabled={busy} onClick={state.cancel}>
          Cancelar
        </Button>
        <Button variant='outlined' disabled={busy} onClick={state.keepAndSave}>
          Mantener sin asignar y guardar
        </Button>
        {discardable.length > 0 && (
          <Button
            variant='contained'
            color='error'
            disabled={busy}
            startIcon={busy ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:trash' />}
            onClick={state.discardAndSave}
          >
            Descartarlas y guardar
          </Button>
        )}
      </DialogActions>
    </Dialog>
  )
}

export default SplitUnassignedPagesDialog
