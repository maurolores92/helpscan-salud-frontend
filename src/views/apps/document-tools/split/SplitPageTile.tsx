import React from 'react'
import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import PdfPageThumbnail from 'src/components/documents/PdfPageThumbnail'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'

interface SplitPageTileProps {
  pdf: PdfDocumentProxy
  pageNumber: number
  selected: boolean
  groupColor: string | null
  groupLabel: string | null
  onToggle: (page: number, withRange: boolean) => void
}

/** Hoja seleccionable: miniatura, número, marca de selección y color del grupo asignado. */
const SplitPageTile = ({ pdf, pageNumber, selected, groupColor, groupLabel, onToggle }: SplitPageTileProps) => (
  <ButtonBase
    onClick={event => onToggle(pageNumber, event.shiftKey)}
    aria-pressed={selected}
    aria-label={`Hoja ${pageNumber}${groupLabel ? `, ${groupLabel}` : ', sin asignar'}`}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      borderRadius: 1,
      overflow: 'hidden',
      border: 3,
      borderColor: selected ? 'primary.main' : (groupColor ?? 'divider'),
      boxShadow: selected ? 4 : 0,
      bgcolor: 'background.paper',
      position: 'relative'
    }}
  >
    <PdfPageThumbnail pdf={pdf} pageNumber={pageNumber} width={140} />
    {selected && (
      <Box sx={{ position: 'absolute', top: 6, right: 6, color: 'primary.main', bgcolor: 'background.paper', borderRadius: '50%', display: 'flex' }}>
        <Icon icon='tabler:circle-check-filled' fontSize={24} />
      </Box>
    )}
    <Box sx={{ width: '100%', px: 1.5, py: 1, bgcolor: groupColor ?? 'action.hover', color: groupColor ? 'common.white' : 'text.primary' }}>
      <Typography variant='caption' noWrap sx={{ display: 'block', fontWeight: 600, color: 'inherit' }}>
        Hoja {pageNumber}
      </Typography>
      <Typography variant='caption' noWrap sx={{ display: 'block', color: 'inherit', opacity: 0.9 }} title={groupLabel ?? ''}>
        {groupLabel ?? 'Sin asignar'}
      </Typography>
    </Box>
  </ButtonBase>
)

export default SplitPageTile
