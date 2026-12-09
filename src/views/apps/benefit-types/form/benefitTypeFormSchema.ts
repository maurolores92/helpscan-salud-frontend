import * as yup from 'yup'
import { BenefitType, BenefitTypePayload, CaseFileOutputMode } from 'src/types/apps/benefitCatalogTypes'

const requirementSchema = yup.object({
  id: yup.number().optional(),
  documentTypeId: yup
    .number()
    .transform((value, original) => (original === '' ? undefined : value))
    .required('Elegí un tipo de documento'),
  isRequired: yup.boolean().default(true),
  allowMultiple: yup.boolean().default(false),
  notes: yup.string().trim().max(255, 'Máximo 255 caracteres').default('')
})

export const benefitTypeFormSchema = yup.object({
  name: yup.string().trim().required('Ingresá un nombre').max(150, 'Máximo 150 caracteres'),
  description: yup.string().trim().max(2000, 'Máximo 2000 caracteres').default(''),
  healthInsurer: yup.string().trim().max(100, 'Máximo 100 caracteres').default(''),
  outputMode: yup.mixed<CaseFileOutputMode>().oneOf(['SINGLE_PDF', 'SEPARATE_FILES']).required(),
  isActive: yup.boolean().default(true),
  requirements: yup
    .array(requirementSchema)
    .min(1, 'Agregá al menos un documento requerido')
    .test('unique-document-types', 'Hay tipos de documento repetidos en la lista', items => {
      const ids = (items ?? []).map(item => item.documentTypeId).filter(Boolean)

      return new Set(ids).size === ids.length
    })
    .required()
})

export type BenefitTypeFormValues = yup.InferType<typeof benefitTypeFormSchema>
export type RequirementFormValues = BenefitTypeFormValues['requirements'][number]

export const EMPTY_REQUIREMENT = {
  documentTypeId: '' as unknown as number,
  isRequired: true,
  allowMultiple: false,
  notes: ''
}

export const buildBenefitTypeFormDefaults = (type?: BenefitType | null): BenefitTypeFormValues => ({
  name: type?.name ?? '',
  description: type?.description ?? '',
  healthInsurer: type?.healthInsurer ?? 'IOMA',
  outputMode: type?.outputMode ?? 'SINGLE_PDF',
  isActive: type?.isActive ?? true,
  requirements: type?.requirements?.length
    ? [...type.requirements]
        .sort((a, b) => a.position - b.position)
        .map(requirement => ({
          id: requirement.id,
          documentTypeId: requirement.documentTypeId,
          isRequired: requirement.isRequired,
          allowMultiple: requirement.allowMultiple,
          notes: requirement.notes ?? ''
        }))
    : [EMPTY_REQUIREMENT]
})

export const buildBenefitTypePayload = (values: BenefitTypeFormValues): BenefitTypePayload => ({
  name: values.name.trim(),
  description: values.description?.trim() || null,
  healthInsurer: values.healthInsurer?.trim() || null,
  outputMode: values.outputMode,
  isActive: values.isActive,
  requirements: values.requirements.map(item => ({
    ...(item.id ? { id: item.id } : {}),
    documentTypeId: Number(item.documentTypeId),
    isRequired: item.isRequired,
    allowMultiple: item.allowMultiple,
    notes: item.notes?.trim() || null
  }))
})
