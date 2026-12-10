import React from 'react'
import Box from '@mui/material/Box'
import { alpha } from '@mui/material/styles'
import type { PdfDocumentProxy } from 'src/lib/pdf/pdfjsLoader'
import { useMarqueeSelection } from './hooks/useMarqueeSelection'
import type { PageGroupInfo } from './hooks/usePageGroupLookup'
import SplitPageTile from './SplitPageTile'

interface SplitPageGridProps {
  pdf: PdfDocumentProxy
  pageCount: number
  selected: number[]
  isSelected: (page: number) => boolean
  isDiscarded: (page: number) => boolean
  isSigned: (page: number) => boolean
  showDiscarded: boolean
  getPageGroup: (page: number) => PageGroupInfo
  onToggle: (page: number, withRange: boolean) => void
  onSelectPages: (pages: number[]) => void
  onPreview: (page: number) => void
  onDiscard: (page: number) => void
  onRestore: (page: number) => void
}

/** Grilla de hojas del lote: clic, Shift + clic, arrastre con el mouse y doble clic para ver en grande. */
const SplitPageGrid = ({
  pdf,
  pageCount,
  selected,
  isSelected,
  isDiscarded,
  isSigned,
  showDiscarded,
  getPageGroup,
  ...handlers
}: SplitPageGridProps) => {
  const { containerRef, marquee, dragging, onPointerDown, onClickCapture } = useMarqueeSelection(selected, handlers.onSelectPages)
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(page => showDiscarded || !isDiscarded(page))

  return (
    <Box
      ref={containerRef}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      sx={{
        mt: 4,
        pb: 2,
        position: 'relative',
        userSelect: 'none',
        cursor: dragging ? 'crosshair' : undefined,
        display: 'grid',
        gap: 3,
        gridTemplateColumns: 'repeat(auto-fill, minmax(146px, 1fr))'
      }}
    >
      {pages.map(page => {
        const group = getPageGroup(page)

        return (
          <SplitPageTile
            key={page}
            pdf={pdf}
            pageNumber={page}
            selected={isSelected(page)}
            discarded={isDiscarded(page)}
            signed={isSigned(page)}
            groupColor={group.color}
            groupLabel={group.label}
            onToggle={handlers.onToggle}
            onPreview={handlers.onPreview}
            onDiscard={handlers.onDiscard}
            onRestore={handlers.onRestore}
          />
        )
      })}

      {marquee && (
        <Box
          aria-hidden
          sx={theme => ({
            position: 'absolute',
            left: marquee.left,
            top: marquee.top,
            width: marquee.right - marquee.left,
            height: marquee.bottom - marquee.top,
            border: 1,
            borderColor: 'primary.main',
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            borderRadius: 0.5,
            pointerEvents: 'none',
            zIndex: 2
          })}
        />
      )}
    </Box>
  )
}

export default SplitPageGrid
