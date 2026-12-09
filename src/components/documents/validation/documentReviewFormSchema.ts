import * as yup from 'yup'
import { DocumentItem, ValidateDocumentPayload } from 'src/types/apps/documentTypes'

export interface ExtractedDataRow {
  key: string
  value: string
}

export interface DocumentReviewFormData {
  documentType: string
  title: string
  documentDate: string
  summary: string
  tags: string
  extractedData: ExtractedDataRow[]
  validationNotes: string
}

export const documentReviewSchema: yup.ObjectSchema<DocumentReviewFormData> = yup.object({
  documentType: yup.string().trim().required('El tipo de documento es obligatorio').max(80),
  title: yup.string().trim().max(255).default(''),
  documentDate: yup
    .string()
    .default('')
    .test('iso-date', 'Fecha inválida', value => !value || /^\d{4}-\d{2}-\d{2}$/.test(value)),
  summary: yup.string().default(''),
  tags: yup.string().default(''),
  extractedData: yup
    .array()
    .of(
      yup.object({
        key: yup.string().trim().required('Clave obligatoria'),
        value: yup.string().default('')
      })
    )
    .default([]),
  validationNotes: yup.string().default('')
})

const stringifyValue = (value: unknown): string =>
  value !== null && typeof value === 'object' ? JSON.stringify(value) : String(value ?? '')

/** Valores iniciales del formulario a partir del documento extraído por la IA. */
export const buildReviewDefaults = (doc: DocumentItem | null): DocumentReviewFormData => ({
  documentType: doc?.documentType || 'documento_general',
  title: doc?.title || '',
  documentDate: doc?.documentDate || '',
  summary: doc?.summary || '',
  tags: (doc?.tags || []).join(', '),
  extractedData: Object.entries(doc?.extractedData || {}).map(([key, value]) => ({
    key,
    value: stringifyValue(value)
  })),
  validationNotes: doc?.validationNotes || ''
})

const normalizeKey = (key: string) => key.trim().toLowerCase().replace(/\s+/g, '_')

/** Convierte el formulario al payload que espera `PATCH /documents/:id/validate`. */
export const buildValidatePayload = (id: number, data: DocumentReviewFormData): ValidateDocumentPayload => ({
  id,
  documentType: normalizeKey(data.documentType),
  title: data.title.trim() || undefined,
  summary: data.summary.trim() || undefined,
  documentDate: data.documentDate || undefined,
  tags: data.tags
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(Boolean),
  extractedData: Object.fromEntries(data.extractedData.map(row => [normalizeKey(row.key), row.value.trim()])),
  validationNotes: data.validationNotes.trim() || undefined
})
