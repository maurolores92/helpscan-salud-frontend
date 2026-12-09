import { SplitGroup, SplitSuggestionGroup } from 'src/types/apps/documentToolsTypes'

/**
 * Operaciones puras sobre los grupos de hojas del área de trabajo.
 * Regla: cada hoja pertenece como máximo a un grupo; asignarla a otro la mueve.
 */

const sortPages = (pages: number[]) => [...new Set(pages)].sort((a, b) => a - b)

const withoutPages = (groups: SplitGroup[], pages: number[]): SplitGroup[] => {
  const removed = new Set(pages)

  return groups
    .map(group => ({ ...group, pages: group.pages.filter(page => !removed.has(page)) }))
    .filter(group => group.pages.length > 0)
}

export const createGroupWithPages = (
  groups: SplitGroup[],
  key: string,
  pages: number[],
  clinicalDocumentTypeId: number | null
): SplitGroup[] => [...withoutPages(groups, pages), { key, pages: sortPages(pages), clinicalDocumentTypeId, title: '' }]

export const addPagesToGroup = (groups: SplitGroup[], key: string, pages: number[]): SplitGroup[] => {
  const target = groups.find(group => group.key === key)
  if (!target) return groups
  const updated = { ...target, pages: sortPages([...target.pages, ...pages]) }
  const rest = withoutPages(groups, pages)

  return rest.some(group => group.key === key)
    ? rest.map(group => (group.key === key ? updated : group))
    : [...rest, updated]
}

/** Convierte la sugerencia de la IA en grupos editables (reemplaza los actuales). */
export const buildGroupsFromSuggestion = (suggestions: SplitSuggestionGroup[], firstKey: number): SplitGroup[] =>
  suggestions.map((suggestion, index) => ({
    key: `group-${firstKey + index}`,
    pages: sortPages(suggestion.pages),
    clinicalDocumentTypeId: suggestion.clinicalDocumentTypeId,
    title: suggestion.title ?? '',
    suggestedConfidence: suggestion.confidence
  }))

export const removePagesFromGroups = (groups: SplitGroup[], pages: number[]): SplitGroup[] => withoutPages(groups, pages)

export const updateGroup = (groups: SplitGroup[], key: string, changes: Partial<Omit<SplitGroup, 'key'>>): SplitGroup[] =>
  groups.map(group => (group.key === key ? { ...group, ...changes } : group))

export const deleteGroup = (groups: SplitGroup[], key: string): SplitGroup[] => groups.filter(group => group.key !== key)

/** Mapa hoja → grupo, para pintar cada miniatura. */
export const buildPageOwnership = (groups: SplitGroup[]): Map<number, SplitGroup> =>
  new Map(groups.flatMap(group => group.pages.map(page => [page, group] as const)))

/** Grupos ordenados por su primera hoja: el orden natural del escaneo. */
export const sortGroupsByFirstPage = (groups: SplitGroup[]): SplitGroup[] =>
  [...groups].sort((a, b) => (a.pages[0] ?? 0) - (b.pages[0] ?? 0))

/** Rango contiguo entre dos hojas (en cualquier dirección), para Shift + clic. */
export const pageRange = (from: number, to: number): number[] => {
  const [start, end] = from <= to ? [from, to] : [to, from]

  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

/** [1,2,3,7] → "1-3, 7" */
export const formatPageRanges = (pages: number[]): string => {
  const ranges: string[] = []
  let start = pages[0]
  let previous = pages[0]
  for (const page of [...pages.slice(1), Number.NaN]) {
    if (page === previous + 1) {
      previous = page
      continue
    }
    ranges.push(start === previous ? `${start}` : `${start}-${previous}`)
    start = page
    previous = page
  }

  return ranges.join(', ')
}
