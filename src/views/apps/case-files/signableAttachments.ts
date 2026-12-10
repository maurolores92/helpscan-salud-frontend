import type { CaseFileAttachment, CaseFileChecklistItem } from 'src/types/apps/caseFileTypes'

export interface SignTarget {
  documentId: number
  name: string
}

/**
 * Adjuntos que se pueden firmar: documentos con PDF propio y sin firmar.
 * Las hojas sin generar (selecciones de un lote) no tienen PDF propio todavía.
 */
export const getSignableAttachments = (item: CaseFileChecklistItem): CaseFileAttachment[] =>
  item.attachments.filter(attachment => attachment.document && !attachment.pages?.length && !attachment.document.signedAt)

export const toSignTarget = (attachment: CaseFileAttachment): SignTarget | null => {
  const document = attachment.document
  if (!document) return null

  return { documentId: document.id, name: document.title || document.originalName }
}

/** Motivo por el que no hay nada para firmar en la fila (para el tooltip del ícono deshabilitado). */
export const describeUnsignableRow = (item: CaseFileChecklistItem): string => {
  if (!item.attachments.length) return 'Primero cargá un documento'
  if (item.attachments.every(attachment => attachment.document?.signedAt)) return 'Ya está firmado'

  return 'Primero generá el documento de las hojas asociadas'
}
