export type DocumentBundleMode = 'SINGLE_PDF' | 'ZIP'

export const BUNDLE_MODE_OPTIONS: { value: DocumentBundleMode; label: string; description: string }[] = [
  { value: 'SINGLE_PDF', label: 'Un solo PDF', description: 'Une todos los documentos en un único archivo, en este orden' },
  { value: 'ZIP', label: 'Archivos separados (ZIP)', description: 'Un PDF por documento, numerados en este orden' }
]

/** Grupo de hojas del área de trabajo que se convertirá en un documento nuevo. */
export interface SplitGroup {
  key: string
  pages: number[]
  clinicalDocumentTypeId: number | null
  title: string
  /** Presente solo si el grupo lo sugirió la IA (confianza 0-1, o null si no la informó). */
  suggestedConfidence?: number | null
}

/** Grupo de hojas sugerido por la IA a partir del encabezado de cada hoja. */
export interface SplitSuggestionGroup {
  pages: number[]
  clinicalDocumentTypeId: number | null
  title: string | null
  confidence: number | null
}

export interface SplitSuggestionResponse {
  pageCount: number
  groups: SplitSuggestionGroup[]
}

export interface SplitSegmentPayload {
  pages: number[]
  clinicalDocumentTypeId?: number | null
  title?: string | null
}

export interface SplitResultItem {
  segmentIndex: number
  reused: boolean
  document: {
    id: number
    title: string | null
    originalName: string
    pageCount: number | null
    clinicalDocumentTypeId: number | null
  }
}

export interface SplitDocumentResponse {
  parentDocumentId: number
  documents: SplitResultItem[]
}

/** Documento dentro de una entrega ordenable. */
export interface BundleItem {
  documentId: number
  title: string
  subtitle: string
  pageCount: number | null
}

/** Hoja del lote ya usada: en una selección de un expediente o dentro de un documento generado (`caseFileId` null). */
export interface PageUsage {
  page: number
  caseFileId: number | null
}

/** Estado de las hojas de un lote: descartadas (descarte lógico, el PDF no cambia) y ya usadas. */
export interface DocumentPageStatus {
  pageCount: number | null
  discardedPages: number[]
  usedPages: PageUsage[]
}
