import React from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import PdfPageThumbnail from 'src/components/documents/PdfPageThumbnail'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'
import SplitPageTileActions from './SplitPageTileActions'

interface SplitPageTileProps {
  pdf: PdfDocumentProxy
  pageNumber: number
  selected: boolean
  discarded: boolean
  /** La hoja tiene firma electrónica. */
  signed: boolean
  groupColor: string | null
  groupLabel: string | null
  onToggle: (page: number, withRange: boolean) => void
  onPreview: (page: number) => void
  onDiscard: (page: number) => void
  onRestore: (page: number) => void
}

const resolveFooter = (discarded: boolean, groupColor: string | null, groupLabel: string | null) => {
  if (discarded) return { bgcolor: 'action.disabledBackground', color: 'text.secondary', label: 'Descartada' }

  return { bgcolor: groupColor ?? 'action.hover', color: groupColor ? 'common.white' : 'text.primary', label: groupLabel ?? 'Sin asignar' }
}

/**
 * Hoja seleccionable: miniatura, número, marca de selección (izquierda), acciones (derecha)
 * y color del grupo asignado. Doble clic la abre en grande. Las descartadas se ven atenuadas.
 */
const SplitPageTile = ({ pdf, pageNumber, selected, discarded, signed, groupColor, groupLabel, ...handlers }: SplitPageTileProps) => {
  const footer = resolveFooter(discarded, groupColor, groupLabel)

  return (
    <Box data-page={pageNumber} sx={{ position: 'relative', '&:hover .page-preview-action, &:focus-within .page-preview-action': { opacity: 1 } }}>
      <ButtonBase
        onClick={event => handlers.onToggle(pageNumber, event.shiftKey)}
        onDoubleClick={() => handlers.onPreview(pageNumber)}
        aria-pressed={selected}
        aria-label={`Hoja ${pageNumber}, ${discarded ? 'descartada' : (groupLabel ?? 'sin asignar')}`}
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 1,
          overflow: 'hidden',
          border: 3,
          borderStyle: discarded && !selected ? 'dashed' : 'solid',
          borderColor: selected ? 'primary.main' : discarded ? 'divider' : (groupColor ?? 'divider'),
          boxShadow: selected ? 4 : 0,
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={discarded ? { opacity: 0.4, filter: 'grayscale(1)' } : undefined}>
          <PdfPageThumbnail pdf={pdf} pageNumber={pageNumber} width={140} />
        </Box>
        <Box sx={{ width: '100%', px: 1.5, py: 1, bgcolor: footer.bgcolor, color: footer.color }}>
          <Typography
            variant='caption'
            noWrap
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600, color: 'inherit' }}
          >
            Hoja {pageNumber}
            {signed && <Icon icon='tabler:signature' fontSize={14} aria-label='Hoja firmada' />}
          </Typography>
          <Typography
            variant='caption'
            noWrap
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'inherit', opacity: 0.9 }}
            title={footer.label}
          >
            {discarded && <Icon icon='tabler:trash' fontSize={12} />}
            {footer.label}
          </Typography>
        </Box>
      </ButtonBase>

      {selected && (
        <Box
          sx={{
            position: 'absolute',
            top: 6,
            left: 6,
            zIndex: 1,
            color: 'primary.main',
            bgcolor: 'background.paper',
            borderRadius: '50%',
            display: 'flex',
            pointerEvents: 'none'
          }}
        >
          <Icon icon='tabler:circle-check-filled' fontSize={24} />
        </Box>
      )}

      <SplitPageTileActions
        pageNumber={pageNumber}
        selected={selected}
        discarded={discarded}
        onPreview={handlers.onPreview}
        onDiscard={handlers.onDiscard}
        onRestore={handlers.onRestore}
      />
    </Box>
  )
}

export default SplitPageTile
