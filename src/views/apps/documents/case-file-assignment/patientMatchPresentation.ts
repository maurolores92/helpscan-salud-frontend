import { PatientMatchInfo } from 'src/types/apps/documentTypes'

export interface PatientMatchBadge {
  label: string
  color: 'success' | 'info' | 'warning'
  icon: string
}

/** Cómo se muestra el motivo de un paciente sugerido (de más a menos confiable). */
export const resolvePatientMatchBadge = (match: PatientMatchInfo | null | undefined): PatientMatchBadge => {
  if (!match) return { label: 'Sugerido', color: 'info', icon: 'tabler:sparkles' }
  if (match.documentNumberMismatch) return { label: 'Mismo nombre, DNI distinto', color: 'warning', icon: 'tabler:alert-triangle' }

  const badges: Record<PatientMatchInfo['method'], PatientMatchBadge> = {
    document_number: { label: 'DNI coincide', color: 'success', icon: 'tabler:id' },
    affiliate_number: { label: 'N° de afiliado coincide', color: 'success', icon: 'tabler:id-badge-2' },
    clinical_record_number: { label: 'N° de HC coincide', color: 'success', icon: 'tabler:clipboard-text' },
    name: { label: 'Coincide el nombre', color: 'warning', icon: 'tabler:user-search' },
    created: { label: 'Paciente nuevo', color: 'info', icon: 'tabler:user-plus' }
  }

  return badges[match.method]
}
