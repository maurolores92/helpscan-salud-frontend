export type PatientDocumentType = 'DNI' | 'LC' | 'LE' | 'PASAPORTE' | 'OTRO'
export type PatientSex = 'F' | 'M' | 'X'
export type AffiliateCondition = 'TITULAR' | 'FAMILIAR'

/** Fila del listado: el backend omite los datos clínicos sensibles. */
export interface PatientListItem {
  id: number
  clinicalRecordNumber: string | null
  lastName: string
  firstName: string
  documentType: PatientDocumentType
  documentNumber: string
  birthDate: string | null
  sex: PatientSex | null
  phone: string | null
  healthInsurer: string | null
  affiliateNumber: string | null
  affiliateCondition: AffiliateCondition | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** Ficha completa del paciente (detalle y edición). */
export interface Patient extends PatientListItem {
  companyId: number
  cuil: string | null
  email: string | null
  address: string | null
  city: string | null
  province: string | null
  postalCode: string | null
  emergencyContactName: string | null
  emergencyContactRelationship: string | null
  emergencyContactPhone: string | null
  insurancePlan: string | null
  holderName: string | null
  holderAffiliateNumber: string | null
  bloodType: string | null
  allergies: string | null
  medicalHistory: string | null
  usualMedication: string | null
  primaryPhysician: string | null
  notes: string | null
}

export type PatientPayload = Partial<Omit<Patient, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>>

export interface FetchPatientsParams {
  search?: string
  isActive?: boolean
  page?: number
  limit?: number
}

export interface PatientsListResponse {
  data: PatientListItem[]
  total: number
  page: number
  limit: number
}

export const PATIENT_DOCUMENT_TYPE_OPTIONS: { value: PatientDocumentType; label: string }[] = [
  { value: 'DNI', label: 'DNI' },
  { value: 'LC', label: 'Libreta Cívica' },
  { value: 'LE', label: 'Libreta de Enrolamiento' },
  { value: 'PASAPORTE', label: 'Pasaporte' },
  { value: 'OTRO', label: 'Otro' }
]

export const PATIENT_SEX_OPTIONS: { value: PatientSex; label: string }[] = [
  { value: 'F', label: 'Femenino' },
  { value: 'M', label: 'Masculino' },
  { value: 'X', label: 'X (no binario)' }
]

export const AFFILIATE_CONDITION_OPTIONS: { value: AffiliateCondition; label: string }[] = [
  { value: 'TITULAR', label: 'Titular' },
  { value: 'FAMILIAR', label: 'Familiar a cargo' }
]

export const BLOOD_TYPE_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', '0+', '0-'].map(value => ({ value, label: value }))

export const DEFAULT_HEALTH_INSURER = 'IOMA'
