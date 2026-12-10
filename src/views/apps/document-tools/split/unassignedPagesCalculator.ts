import { PageUsage } from 'src/types/apps/documentToolsTypes'

export interface UnassignedPagesInput {
  pageCount: number
  /** Hojas asociadas a algún grupo del área de trabajo (guardado o no). */
  assignedPages: Set<number>
  discardedPages: Set<number>
  usedPages: PageUsage[]
  /** Expediente en el que se está trabajando: sus selecciones guardadas se reemplazan al guardar. */
  caseFileId: number | null
}

export interface UnassignedPages {
  /** Sin asignar y libres: se pueden descartar al guardar. */
  discardable: number[]
  /** Sin asignar acá, pero asociadas a otro expediente o dentro de un documento generado: no se descartan. */
  usedElsewhere: number[]
}

/**
 * Hojas que quedarían sin asignar al guardar, separadas según se puedan descartar o no.
 * Las selecciones guardadas de este mismo expediente no cuentan como uso: guardar las reemplaza.
 */
export const classifyUnassignedPages = ({
  pageCount,
  assignedPages,
  discardedPages,
  usedPages,
  caseFileId
}: UnassignedPagesInput): UnassignedPages => {
  const usedElsewhere = new Set(usedPages.filter(item => item.caseFileId === null || item.caseFileId !== caseFileId).map(item => item.page))
  const unassigned = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    page => !assignedPages.has(page) && !discardedPages.has(page)
  )

  return {
    discardable: unassigned.filter(page => !usedElsewhere.has(page)),
    usedElsewhere: unassigned.filter(page => usedElsewhere.has(page))
  }
}
