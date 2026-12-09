import { CaseFileDetail, CaseFilePageSelection, CaseFilePageSelectionPayload } from 'src/types/apps/caseFileTypes'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'

/**
 * Conversión pura entre los grupos de hojas del área de trabajo y las selecciones
 * guardadas en el expediente (cada grupo = hojas asociadas a un requisito / tipo de documento).
 */

export type SplitGroupInput = Omit<SplitGroup, 'key'>

export interface CaseFileTypeOption {
  id: number
  name: string
  isRequired: boolean
  /** El tipo ya tiene documentos u hojas de OTRO documento en el expediente. */
  loadedElsewhere: boolean
}

/** Tipos de documento que pide el expediente, en el orden del checklist. */
export const buildCaseFileTypeOptions = (detail: CaseFileDetail, documentId: number): CaseFileTypeOption[] =>
  detail.checklist.map(item => ({
    id: item.documentTypeId,
    name: item.documentTypeName,
    isRequired: item.isRequired,
    loadedElsewhere: item.attachments.some(attachment => !attachment.pages || attachment.document?.id !== documentId)
  }))

export const selectionsToGroups = (selections: CaseFilePageSelection[], detail: CaseFileDetail): SplitGroupInput[] => {
  const typeByRequirement = new Map(detail.checklist.map(item => [item.requirementId, item.documentTypeId]))

  return selections.map(selection => ({
    pages: [...selection.pages].sort((a, b) => a - b),
    clinicalDocumentTypeId: typeByRequirement.get(selection.requirementId) ?? null,
    title: selection.title ?? ''
  }))
}

/** Grupos → selecciones a guardar; `unmatched` cuenta los grupos sin un tipo del expediente. */
export const groupsToSelections = (
  groups: SplitGroupInput[],
  detail: CaseFileDetail
): { selections: CaseFilePageSelectionPayload[]; unmatched: number } => {
  const requirementByType = new Map(detail.checklist.map(item => [item.documentTypeId, item.requirementId]))
  const selections = groups.flatMap(group => {
    const requirementId = group.clinicalDocumentTypeId ? requirementByType.get(group.clinicalDocumentTypeId) : undefined

    return requirementId ? [{ requirementId, pages: group.pages, title: group.title.trim() || null }] : []
  })

  return { selections, unmatched: groups.length - selections.length }
}

/** Huella de los grupos (sin claves internas) para saber si hay cambios sin guardar. */
export const serializeGroups = (groups: SplitGroupInput[]): string =>
  groups
    .map(group => `${group.clinicalDocumentTypeId ?? '-'}:${[...group.pages].sort((a, b) => a - b).join(',')}:${group.title.trim()}`)
    .sort()
    .join('|')
