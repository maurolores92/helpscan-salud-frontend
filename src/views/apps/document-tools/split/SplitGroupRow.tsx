import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'
import { formatPageRanges } from './splitGroupOperations'

/** Por debajo de esta confianza, el grupo sugerido se marca para revisar. */
const LOW_CONFIDENCE = 0.6

const SuggestionChip = ({ confidence }: { confidence: number | null | undefined }) => {
  if (confidence === undefined) return null
  const needsReview = confidence !== null && confidence < LOW_CONFIDENCE

  return (
    <Chip
      size='small'
      variant='outlined'
      color={needsReview ? 'warning' : 'info'}
      icon={<Icon icon={needsReview ? 'tabler:alert-triangle' : 'tabler:sparkles'} fontSize={13} />}
      label={needsReview ? 'IA · revisar' : 'IA'}
      sx={{ height: 20 }}
    />
  )
}

interface SplitGroupRowProps {
  group: SplitGroup
  color: string
  selectedCount: number
  onAddSelection: (key: string) => void
  onSelectPages: (pages: number[]) => void
  onChangeTitle: (key: string, title: string) => void
  onDelete: (key: string) => void
}

/** Grupo de hojas asociado a un tipo de documento: sus hojas, título opcional y acciones. */
const SplitGroupRow = ({ group, color, selectedCount, onAddSelection, onSelectPages, onChangeTitle, onDelete }: SplitGroupRowProps) => (
  <Box sx={{ borderLeft: 4, borderColor: color, pl: 2, py: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography variant='caption' sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>
        Hojas {formatPageRanges(group.pages)} · {group.pages.length} {group.pages.length === 1 ? 'hoja' : 'hojas'}
      </Typography>
      <SuggestionChip confidence={group.suggestedConfidence} />
      {selectedCount > 0 && (
        <Tooltip title={`Sumar las ${selectedCount} hojas seleccionadas a este grupo`}>
          <IconButton size='small' color='primary' aria-label='Sumar hojas seleccionadas' onClick={() => onAddSelection(group.key)}>
            <Icon icon='tabler:square-plus' fontSize={18} />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title='Seleccionar sus hojas'>
        <IconButton size='small' aria-label='Seleccionar sus hojas' onClick={() => onSelectPages(group.pages)}>
          <Icon icon='tabler:pointer' fontSize={18} />
        </IconButton>
      </Tooltip>
      <Tooltip title='Quitar asociación'>
        <IconButton size='small' color='error' aria-label='Quitar asociación' onClick={() => onDelete(group.key)}>
          <Icon icon='tabler:trash' fontSize={18} />
        </IconButton>
      </Tooltip>
    </Box>
    <TextField
      size='small'
      placeholder='Título (opcional)'
      value={group.title}
      onChange={e => onChangeTitle(group.key, e.target.value.slice(0, 150))}
      slotProps={{ htmlInput: { 'aria-label': 'Título del documento' } }}
    />
  </Box>
)

export default SplitGroupRow
