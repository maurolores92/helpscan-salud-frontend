import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'

interface SplitPageTileActionsProps {
  pageNumber: number
  selected: boolean
  discarded: boolean
  onPreview: (page: number) => void
  onDiscard: (page: number) => void
  onRestore: (page: number) => void
}

const actionSx = {
  bgcolor: 'background.paper',
  boxShadow: 1,
  '&:hover': { bgcolor: 'background.paper' }
} as const

/**
 * Botones a la derecha de la miniatura: descartar (si está seleccionada) o restaurar (si está
 * descartada), y ver en grande (al pasar el mouse). Con `data-marquee-ignore` no inician el arrastre.
 */
const SplitPageTileActions = ({ pageNumber, selected, discarded, onPreview, onDiscard, onRestore }: SplitPageTileActionsProps) => (
  <Box sx={{ position: 'absolute', top: 6, right: 6, zIndex: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
    {discarded && (
      <Tooltip title='Restaurar hoja'>
        <IconButton
          data-marquee-ignore
          size='small'
          color='primary'
          aria-label={`Restaurar hoja ${pageNumber}`}
          onClick={() => onRestore(pageNumber)}
          sx={actionSx}
        >
          <Icon icon='tabler:restore' fontSize={18} />
        </IconButton>
      </Tooltip>
    )}
    {selected && !discarded && (
      <Tooltip title='Descartar las hojas seleccionadas'>
        <IconButton
          data-marquee-ignore
          size='small'
          color='error'
          aria-label='Descartar las hojas seleccionadas'
          onClick={() => onDiscard(pageNumber)}
          sx={actionSx}
        >
          <Icon icon='tabler:trash' fontSize={18} />
        </IconButton>
      </Tooltip>
    )}
    <Tooltip title='Ver en grande'>
      <IconButton
        className='page-preview-action'
        data-marquee-ignore
        size='small'
        aria-label={`Ver hoja ${pageNumber} en grande`}
        onClick={() => onPreview(pageNumber)}
        sx={{
          ...actionSx,
          opacity: 0,
          transition: 'opacity .15s',
          // Sin mouse (tablets) no hay hover: la lupa queda siempre visible.
          '@media (hover: none)': { opacity: 1 }
        }}
      >
        <Icon icon='tabler:zoom-in' fontSize={18} />
      </IconButton>
    </Tooltip>
  </Box>
)

export default SplitPageTileActions
