import { getPageSignatures } from 'src/components/signature/pageSignatures'
import type { CaseFileAttachment, CaseFileChecklistItem } from 'src/types/apps/caseFileTypes'
import type { DocumentSignatureInfo } from 'src/types/apps/documentSignatureTypes'

export interface SignTarget {
  documentId: number
  name: string
  /** Firmas que ya tiene (se pueden sumar más, en otras hojas o en las mismas). */
  signatureInfo: DocumentSignatureInfo | null
}

/**
 * Adjuntos que se pueden firmar: documentos con PDF propio (firmados o no).
 * Las hojas sin generar (selecciones de un lote) no tienen PDF propio todavía.
 */
export const getSignableAttachments = (item: CaseFileChecklistItem): CaseFileAttachment[] =>
  item.attachments.filter(attachment => attachment.document && !attachment.pages?.length)

export const toSignTarget = (attachment: CaseFileAttachment): SignTarget | null => {
  const document = attachment.document
  if (!document) return null

  return {
    documentId: document.id,
    name: document.title || document.originalName,
    signatureInfo: document.signatureInfo ?? null
  }
}

/** "2 hojas firmadas" para distinguir los documentos que ya tienen firmas. */
export const describeSignedPages = (target: SignTarget): string | null => {
  const pages = new Set(getPageSignatures(target.signatureInfo).map(signature => signature.page)).size
  if (!pages) return null

  return pages === 1 ? '1 hoja firmada' : `${pages} hojas firmadas`
}

/** Motivo por el que no hay nada para firmar en la fila (para el tooltip del ícono deshabilitado). */
export const describeUnsignableRow = (item: CaseFileChecklistItem): string =>
  item.attachments.length ? 'Primero generá el documento de las hojas asociadas' : 'Primero cargá un documento'
