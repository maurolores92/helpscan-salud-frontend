import * as yup from 'yup'
import { CaseFilePayload } from 'src/types/apps/caseFileTypes'

const emptyToUndefined = (value: unknown, original: unknown) => (original === '' || original === null ? undefined : value)

export const caseFileFormSchema = yup.object({
  patientId: yup.number().transform(emptyToUndefined).required('Elegí un paciente'),
  benefitTypeId: yup.number().transform(emptyToUndefined).required('Elegí un tipo de prestación'),
  serviceDateFrom: yup.string().default(''),
  serviceDateTo: yup
    .string()
    .default('')
    .test('date-range', 'La fecha de fin no puede ser anterior al inicio', function (value) {
      const from = this.parent.serviceDateFrom as string

      return !value || !from || value >= from
    }),
  authorizationNumber: yup.string().trim().max(60, 'Máximo 60 caracteres').default(''),
  notes: yup.string().trim().max(4000, 'Máximo 4000 caracteres').default('')
})

export type CaseFileFormValues = yup.InferType<typeof caseFileFormSchema>

export const CASE_FILE_FORM_DEFAULTS = {
  patientId: '' as unknown as number,
  benefitTypeId: '' as unknown as number,
  serviceDateFrom: '',
  serviceDateTo: '',
  authorizationNumber: '',
  notes: ''
}

export const buildCaseFilePayload = (values: CaseFileFormValues): CaseFilePayload => ({
  patientId: Number(values.patientId),
  benefitTypeId: Number(values.benefitTypeId),
  serviceDateFrom: values.serviceDateFrom || null,
  serviceDateTo: values.serviceDateTo || null,
  authorizationNumber: values.authorizationNumber?.trim() || null,
  notes: values.notes?.trim() || null
})
