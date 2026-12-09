import {
  AFFILIATE_CONDITION_OPTIONS,
  PATIENT_SEX_OPTIONS,
  PatientListItem
} from 'src/types/apps/patientTypes'

/** Formateo puro de datos de paciente para la UI. */

export const formatPatientFullName = (patient: Pick<PatientListItem, 'lastName' | 'firstName'>) =>
  `${patient.lastName}, ${patient.firstName}`

/** Edad en años cumplidos a partir de una fecha `YYYY-MM-DD` (null si no hay fecha). */
export const calculateAge = (birthDate: string | null, today: Date = new Date()): number | null => {
  if (!birthDate) return null
  const [year, month, day] = birthDate.split('-').map(Number)
  if (!year || !month || !day) return null

  const hadBirthdayThisYear =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)

  return today.getFullYear() - year - (hadBirthdayThisYear ? 0 : 1)
}

export const formatBirthDate = (birthDate: string | null) => {
  if (!birthDate) return '—'
  const [year, month, day] = birthDate.split('-')

  return `${day}/${month}/${year}`
}

/** DNI con separadores de miles (30.123.456); otros documentos se muestran tal cual. */
export const formatDocument = (patient: Pick<PatientListItem, 'documentType' | 'documentNumber'>) => {
  const isNumeric = /^\d+$/.test(patient.documentNumber)
  const number = isNumeric ? Number(patient.documentNumber).toLocaleString('es-AR') : patient.documentNumber

  return `${patient.documentType} ${number}`
}

const labelFrom = (options: { value: string; label: string }[], value: string | null) =>
  options.find(opt => opt.value === value)?.label ?? '—'

export const formatSex = (sex: string | null) => labelFrom(PATIENT_SEX_OPTIONS, sex)

export const formatAffiliateCondition = (condition: string | null) =>
  labelFrom(AFFILIATE_CONDITION_OPTIONS, condition)
