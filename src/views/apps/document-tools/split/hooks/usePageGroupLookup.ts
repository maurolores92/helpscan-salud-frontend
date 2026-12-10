import { useCallback } from 'react'
import { useTheme } from '@mui/material/styles'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'
import { resolveGroupColor, resolveGroupLabel } from '../splitGroupPalette'

export interface PageGroupInfo {
  color: string | null
  label: string | null
}

/** Devuelve, para cada hoja, el color y el nombre del grupo al que está asignada (o null si no tiene). */
export const usePageGroupLookup = (groups: SplitGroup[], ownership: Map<number, SplitGroup>, typeNames: Map<number, string>) => {
  const theme = useTheme()

  return useCallback(
    (page: number): PageGroupInfo => {
      const owner = ownership.get(page)
      if (!owner) return { color: null, label: null }
      const ownerIndex = groups.findIndex(group => group.key === owner.key)

      return { color: resolveGroupColor(theme, groups, owner.key), label: resolveGroupLabel(owner, ownerIndex, typeNames) }
    },
    [theme, groups, ownership, typeNames]
  )
}
