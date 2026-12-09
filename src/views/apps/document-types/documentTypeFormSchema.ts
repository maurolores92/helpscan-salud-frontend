import * as yup from 'yup'
import { ClinicalDocumentType, ClinicalDocumentTypePayload } from 'src/types/apps/benefitCatalogTypes'

export const documentTypeFormSchema = yup.object({
  name: yup.string().trim().required('Ingresá un nombre').max(120, 'Máximo 120 caracteres'),
  description: yup.string().trim().max(2000, 'Máximo 2000 caracteres').default(''),
  isActive: yup.boolean().default(true)
})

export type DocumentTypeFormValues = yup.InferType<typeof documentTypeFormSchema>

export const buildDocumentTypeFormDefaults = (type?: ClinicalDocumentType | null): DocumentTypeFormValues => ({
  name: type?.name ?? '',
  description: type?.description ?? '',
  isActive: type?.isActive ?? true
})

export const buildDocumentTypePayload = (values: DocumentTypeFormValues): ClinicalDocumentTypePayload => ({
  name: values.name.trim(),
  description: values.description?.trim() || null,
  isActive: values.isActive
})
