export interface AuditFilters {
  search: string
  action: string
  module: string
  userId: number | null
  patientId: number | null
  /** Nombre del paciente para mostrarlo en el selector cuando llega desde la URL. */
  patientLabel: string | null
  caseFileId: number | null
  documentId: number | null
  /** Fechas locales `YYYY-MM-DD` (vacío = sin límite). */
  dateFrom: string
  dateTo: string
}

export const EMPTY_AUDIT_FILTERS: AuditFilters = {
  search: '',
  action: '',
  module: '',
  userId: null,
  patientId: null,
  patientLabel: null,
  caseFileId: null,
  documentId: null,
  dateFrom: '',
  dateTo: ''
}

/** Inicio del día local en ISO (lo que el backend compara contra `created_at`). */
export const localDayStartIso = (day: string) => new Date(`${day}T00:00:00`).toISOString()

/** Fin del día local en ISO. */
export const localDayEndIso = (day: string) => new Date(`${day}T23:59:59.999`).toISOString()

/** Fecha local de hoy en formato `YYYY-MM-DD`. */
export const todayLocalDay = () => {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export const hasActiveAuditFilters = (filters: AuditFilters) =>
  Object.entries(filters).some(([key, value]) => key !== 'patientLabel' && value !== '' && value !== null)

/** Traduce los filtros de pantalla a los parámetros de `GET /audit`. */
export const buildAuditQueryParams = (filters: AuditFilters): Record<string, string | number> => {
  const params: Record<string, string | number> = {}
  if (filters.search.trim()) params.search = filters.search.trim()
  if (filters.action) params.action = filters.action
  if (filters.module) params.entity = filters.module
  if (filters.userId) params.userId = filters.userId
  if (filters.patientId) params.patientId = filters.patientId
  if (filters.caseFileId) params.caseFileId = filters.caseFileId
  if (filters.documentId) {
    params.entity = 'Document'
    params.entityId = String(filters.documentId)
  }
  if (filters.dateFrom) params.dateFrom = localDayStartIso(filters.dateFrom)
  if (filters.dateTo) params.dateTo = localDayEndIso(filters.dateTo)

  return params
}

const toPositiveInt = (value: unknown): number | null => {
  const parsed = Number(Array.isArray(value) ? value[0] : value)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

/** Filtros iniciales a partir de la URL (enlaces "Ver en Auditoría" desde los historiales). */
export const parseAuditFiltersFromQuery = (query: Record<string, unknown>): AuditFilters => ({
  ...EMPTY_AUDIT_FILTERS,
  patientId: toPositiveInt(query.patientId),
  patientLabel: typeof query.label === 'string' ? query.label : null,
  caseFileId: toPositiveInt(query.caseFileId),
  documentId: toPositiveInt(query.documentId),
  userId: toPositiveInt(query.userId)
})
