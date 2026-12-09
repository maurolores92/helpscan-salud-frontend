import { CaseFilePatientSummary } from 'src/types/apps/caseFileTypes'

export const formatCaseFilePatient = (patient?: CaseFilePatientSummary | null) =>
  patient ? `${patient.lastName}, ${patient.firstName}` : '—'

export const formatCaseFilePatientId = (patient?: CaseFilePatientSummary | null) =>
  patient?.documentNumber ? `${patient.documentType} ${patient.documentNumber}` : 'Sin documento'

const formatDate = (value: string) => value.split('-').reverse().join('/')

/** Período de la prestación: "dd/mm/aaaa – dd/mm/aaaa", una sola fecha o "Sin fecha". */
export const formatServicePeriod = (from: string | null, to: string | null) => {
  if (from && to && from !== to) return `${formatDate(from)} – ${formatDate(to)}`
  if (from || to) return formatDate((from || to) as string)

  return 'Sin fecha'
}
