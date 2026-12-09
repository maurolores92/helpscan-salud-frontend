import { Theme } from '@mui/material/styles'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'

const GROUP_COLOR_KEYS = ['primary', 'info', 'success', 'warning', 'error', 'secondary'] as const

/** Color de la paleta del tema para un grupo, según su posición en la lista. */
export const resolveGroupColor = (theme: Theme, groups: SplitGroup[], key: string): string => {
  const index = groups.findIndex(group => group.key === key)
  const colorKey = GROUP_COLOR_KEYS[(index < 0 ? 0 : index) % GROUP_COLOR_KEYS.length]

  return theme.palette[colorKey].main
}

/** Nombre visible de un grupo: título propio, tipo de documento o "Grupo N". */
export const resolveGroupLabel = (group: SplitGroup, index: number, typeNames: Map<number, string>): string =>
  group.title.trim() ||
  (group.clinicalDocumentTypeId ? typeNames.get(group.clinicalDocumentTypeId) : undefined) ||
  `Grupo ${index + 1} (sin tipo)`
