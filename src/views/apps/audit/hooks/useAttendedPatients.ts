import { useCallback, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { useTrackedLoad } from 'src/hooks/useTrackedLoad'
import { AttendedPatientsSummary } from 'src/types/apps/auditTypes'
import { localDayEndIso, localDayStartIso, todayLocalDay } from '../utils/auditQueryParams'

interface UseAttendedPatientsParams {
  dateFrom: string
  dateTo: string
  userId: number | null
  enabled: boolean
}

/**
 * Resumen de pacientes atendidos en el período elegido en la página (sin fechas = hoy).
 * Un paciente cuenta como atendido si un usuario registró una acción sobre él, sus documentos o expedientes.
 */
export const useAttendedPatients = ({ dateFrom, dateTo, userId, enabled }: UseAttendedPatientsParams) => {
  const [summary, setSummary] = useState<AttendedPatientsSummary | null>(null)
  const from = dateFrom || dateTo || todayLocalDay()
  const to = dateTo || (dateFrom ? todayLocalDay() : from)

  const fetchSummary = useCallback(async () => {
    const response = await apiConnector.get<AttendedPatientsSummary>('/audit/attended-patients', {
      dateFrom: localDayStartIso(from),
      dateTo: localDayEndIso(to),
      ...(userId ? { userId } : {})
    })
    setSummary(response ?? null)
  }, [from, to, userId])

  const { loading } = useTrackedLoad(fetchSummary, enabled)

  return { summary, loading, period: { from, to } }
}
