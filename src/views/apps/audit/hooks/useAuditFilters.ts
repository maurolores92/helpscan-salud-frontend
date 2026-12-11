import { useCallback, useState } from 'react'
import { useRouter } from 'next/router'
import { AuditFilters, EMPTY_AUDIT_FILTERS, parseAuditFiltersFromQuery } from '../utils/auditQueryParams'

const INITIAL_PAGINATION = { page: 0, pageSize: 10 }

/**
 * Filtros y paginación de la página de Auditoría. Toma los filtros iniciales de la URL
 * (enlaces "Ver en Auditoría" desde el historial de un paciente, expediente o documento).
 */
export const useAuditFilters = () => {
  const router = useRouter()
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_AUDIT_FILTERS)
  const [paginationModel, setPaginationModel] = useState(INITIAL_PAGINATION)
  const [initializedFromUrl, setInitializedFromUrl] = useState(false)

  // Se inicializa una sola vez, durante el render, cuando la URL ya está disponible
  if (router.isReady && !initializedFromUrl) {
    setInitializedFromUrl(true)
    setFilters(parseAuditFiltersFromQuery(router.query))
  }

  const updateFilter = useCallback(<K extends keyof AuditFilters>(key: K, value: AuditFilters[K]) => {
    setFilters(previous => ({ ...previous, [key]: value }))
    setPaginationModel(previous => ({ ...previous, page: 0 }))
  }, [])

  const updatePatient = useCallback((patientId: number | null, patientLabel: string | null) => {
    setFilters(previous => ({ ...previous, patientId, patientLabel }))
    setPaginationModel(previous => ({ ...previous, page: 0 }))
  }, [])

  const clearFilters = useCallback(() => {
    setFilters(EMPTY_AUDIT_FILTERS)
    setPaginationModel(previous => ({ ...previous, page: 0 }))
    if (Object.keys(router.query).length) void router.replace('/audit', undefined, { shallow: true })
  }, [router])

  return {
    filters,
    ready: initializedFromUrl,
    updateFilter,
    updatePatient,
    clearFilters,
    paginationModel,
    setPaginationModel
  }
}

export type AuditFiltersState = ReturnType<typeof useAuditFilters>
