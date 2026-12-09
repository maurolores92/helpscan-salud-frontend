import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import { alpha, useTheme } from '@mui/material/styles'
import Icon from 'src/@core/components/icon'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'
import SplitGroupRow from './SplitGroupRow'
import { resolveGroupColor } from './splitGroupPalette'

export interface SplitGroupHandlers {
  selectedCount: number
  allGroups: SplitGroup[]
  onAddSelection: (key: string) => void
  onSelectPages: (pages: number[]) => void
  onChangeTitle: (key: string, title: string) => void
  onDelete: (key: string) => void
}

interface SplitDocumentTypeItemProps extends SplitGroupHandlers {
  name: string
  groups: SplitGroup[]
  isRequired?: boolean
  /** El expediente ya tiene este tipo cargado desde otro documento. */
  loadedElsewhere?: boolean
  /** Crea un documento nuevo de este tipo con las hojas seleccionadas. */
  onAssignSelection: () => void
}

/** Tipo de documento: destino de las hojas seleccionadas y sus documentos ya armados. */
const SplitDocumentTypeItem = ({ name, groups, isRequired, loadedElsewhere, onAssignSelection, ...handlers }: SplitDocumentTypeItemProps) => {
  const theme = useTheme()
  const done = groups.length > 0 || Boolean(loadedElsewhere)
  const pages = groups.reduce((total, group) => total + group.pages.length, 0)
  const canAssign = handlers.selectedCount > 0

  return (
    <Box
      sx={{
        borderRadius: 1,
        border: 1,
        borderColor: done ? 'success.main' : 'divider',
        bgcolor: done ? alpha(theme.palette.success.main, 0.05) : 'background.paper'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
        <Box sx={{ display: 'flex', color: done ? 'success.main' : 'text.disabled' }}>
          <Icon icon={done ? 'tabler:circle-check-filled' : 'tabler:circle-dashed'} fontSize={22} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
            {name}
          </Typography>
          <Typography variant='caption' sx={{ display: 'block', color: 'text.secondary' }}>
            {[
              isRequired === undefined ? '' : isRequired ? 'Obligatorio' : 'Opcional',
              groups.length ? `${pages} ${pages === 1 ? 'hoja asociada' : 'hojas asociadas'}` : '',
              loadedElsewhere ? 'Ya cargado desde otro documento' : ''
            ]
              .filter(Boolean)
              .join(' · ')}
          </Typography>
        </Box>
        <Button
          size='small'
          variant={canAssign ? 'contained' : 'text'}
          disabled={!canAssign}
          onClick={onAssignSelection}
          startIcon={<Icon icon='tabler:plus' fontSize={16} />}
        >
          {canAssign ? `${handlers.selectedCount} ${handlers.selectedCount === 1 ? 'hoja' : 'hojas'}` : 'Asignar'}
        </Button>
      </Box>
      {groups.length > 0 && (
        <Box sx={{ px: 2, pb: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {groups.map(group => (
            <SplitGroupRow
              key={group.key}
              group={group}
              color={resolveGroupColor(theme, handlers.allGroups, group.key)}
              selectedCount={handlers.selectedCount}
              onAddSelection={handlers.onAddSelection}
              onSelectPages={handlers.onSelectPages}
              onChangeTitle={handlers.onChangeTitle}
              onDelete={handlers.onDelete}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}

export default SplitDocumentTypeItem
