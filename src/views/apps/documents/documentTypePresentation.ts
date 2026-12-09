/** Presentación (etiqueta e ícono) de los tipos de documento detectados por la IA. */

const DOCUMENT_TYPE_ICONS: Record<string, string> = {
  historia_clinica: 'tabler:clipboard-heart',
  epicrisis: 'tabler:file-report',
  informe_estudio: 'tabler:microscope',
  laboratorio: 'tabler:flask',
  receta: 'tabler:prescription',
  orden_medica: 'tabler:file-certificate',
  certificado_medico: 'tabler:certificate',
  consentimiento: 'tabler:writing-sign',
  documento_general: 'tabler:file-text'
}

const FALLBACK_ICON = 'tabler:file-text'

export const resolveDocumentTypeIcon = (type?: string | null): string =>
  DOCUMENT_TYPE_ICONS[(type || '').toLowerCase().trim()] || FALLBACK_ICON

export const formatDocumentTypeLabel = (raw: string): string =>
  raw.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase())
