import * as yup from 'yup'
import { DEFAULT_HEALTH_INSURER, Patient, PatientPayload } from 'src/types/apps/patientTypes'

const optionalText = (max: number) => yup.string().trim().max(max, `Máximo ${max} caracteres`).default('')

export const patientFormSchema = yup.object({
  clinicalRecordNumber: optionalText(50),
  lastName: yup.string().trim().required('El apellido es obligatorio').max(100).default(''),
  firstName: yup.string().trim().required('El nombre es obligatorio').max(100).default(''),
  documentType: yup.string().required().default('DNI'),
  documentNumber: yup
    .string()
    .trim()
    .required('El número de documento es obligatorio')
    .max(30)
    .default('')
    .when('documentType', {
      is: (type: string) => ['DNI', 'LC', 'LE'].includes(type),
      then: schema => schema.test('dni', 'Debe tener entre 7 y 8 dígitos', v => /^\d{7,8}$/.test((v || '').replace(/\D/g, '')))
    }),
  cuil: optionalText(20).test(
    'cuil',
    'El CUIL debe tener 11 dígitos (ej: 20-12345678-3)',
    v => !v || /^\d{11}$/.test(v.replace(/\D/g, ''))
  ),
  birthDate: yup
    .string()
    .default('')
    .test('past', 'La fecha no puede ser futura', v => !v || new Date(v) <= new Date()),
  sex: yup.string().default(''),
  phone: optionalText(50),
  email: optionalText(150).email('El email no es válido'),
  address: optionalText(255),
  city: optionalText(120),
  province: optionalText(80),
  postalCode: optionalText(15),
  emergencyContactName: optionalText(150),
  emergencyContactRelationship: optionalText(60),
  emergencyContactPhone: optionalText(50),
  healthInsurer: optionalText(100),
  affiliateNumber: optionalText(50),
  insurancePlan: optionalText(100),
  affiliateCondition: yup.string().default(''),
  holderName: optionalText(200),
  holderAffiliateNumber: optionalText(50),
  bloodType: yup.string().default(''),
  allergies: optionalText(5000),
  medicalHistory: optionalText(5000),
  usualMedication: optionalText(5000),
  primaryPhysician: optionalText(150),
  notes: optionalText(5000)
})

export type PatientFormValues = yup.InferType<typeof patientFormSchema>

const FORM_KEYS = Object.keys(patientFormSchema.fields) as (keyof PatientFormValues)[]

/** Valores iniciales del formulario: vacío para alta (IOMA por defecto) o la ficha para edición. */
/** Valores iniciales: de un paciente existente o de datos parciales (por ejemplo, leídos de un documento). */
export const buildPatientFormDefaults = (patient?: Partial<Patient> | null): PatientFormValues => {
  const empty = { ...(patientFormSchema.getDefault() as PatientFormValues), healthInsurer: DEFAULT_HEALTH_INSURER }
  if (!patient) return empty

  return FORM_KEYS.reduce((acc, key) => ({ ...acc, [key]: patient[key as keyof Patient] ?? empty[key] }), empty)
}

/** Convierte el formulario en payload de API: los campos vacíos viajan como `null` para poder borrarlos. */
export const buildPatientPayload = (values: PatientFormValues): PatientPayload =>
  Object.fromEntries(
    FORM_KEYS.map(key => {
      const value = typeof values[key] === 'string' ? values[key].trim() : values[key]

      return [key, value === '' ? null : value]
    })
  ) as PatientPayload
