import { useMemo, useState } from 'react'
import { SplitGroup, SplitSuggestionGroup } from 'src/types/apps/documentToolsTypes'
import {
  addPagesToGroup,
  buildGroupsFromSuggestion,
  buildPageOwnership,
  createGroupWithPages,
  deleteGroup,
  removePagesFromGroups,
  sortGroupsByFirstPage,
  updateGroup
} from '../splitGroupOperations'

/** Grupos de hojas del área de trabajo (cada grupo será un documento nuevo). */
export const useSplitGroups = (pageCount: number, discardedPages: number[] = []) => {
  const [groups, setGroups] = useState<SplitGroup[]>([])
  const [nextKey, setNextKey] = useState(1)

  const orderedGroups = useMemo(() => sortGroupsByFirstPage(groups), [groups])
  const ownership = useMemo(() => buildPageOwnership(groups), [groups])
  // Las hojas descartadas no se asignan: no cuentan como pendientes.
  const discarded = useMemo(() => new Set(discardedPages), [discardedPages])
  const unassignedCount = Math.max(pageCount - ownership.size - discarded.size, 0)

  const createGroup = (pages: number[], clinicalDocumentTypeId: number | null) => {
    if (!pages.length) return
    setGroups(prev => createGroupWithPages(prev, `group-${nextKey}`, pages, clinicalDocumentTypeId))
    setNextKey(prev => prev + 1)
  }

  /** Una hoja por grupo, para todas las hojas sin asignar (útil cuando cada hoja es un documento). */
  const createOneGroupPerUnassignedPage = () => {
    const unassigned = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
      page => !ownership.has(page) && !discarded.has(page)
    )
    setGroups(prev =>
      unassigned.reduce(
        (acc, page, index) => createGroupWithPages(acc, `group-${nextKey + index}`, [page], null),
        prev
      )
    )
    setNextKey(prev => prev + unassigned.length)
  }

  /** Reemplaza los grupos por los guardados en el expediente. */
  const loadGroups = (inputs: Omit<SplitGroup, 'key'>[]) =>
    setGroups(inputs.map((input, index) => ({ ...input, key: `saved-${index}` })))

  const replaceGroups = (suggestions: SplitSuggestionGroup[]) => {
    setGroups(buildGroupsFromSuggestion(suggestions, nextKey))
    setNextKey(prev => prev + suggestions.length)
  }

  return {
    groups: orderedGroups,
    replaceGroups,
    loadGroups,
    ownership,
    unassignedCount,
    createGroup,
    createOneGroupPerUnassignedPage,
    addToGroup: (key: string, pages: number[]) => setGroups(prev => addPagesToGroup(prev, key, pages)),
    removePages: (pages: number[]) => setGroups(prev => removePagesFromGroups(prev, pages)),
    updateGroup: (key: string, changes: Partial<Omit<SplitGroup, 'key'>>) => setGroups(prev => updateGroup(prev, key, changes)),
    deleteGroup: (key: string) => setGroups(prev => deleteGroup(prev, key))
  }
}
