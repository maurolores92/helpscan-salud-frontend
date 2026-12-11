export type AuditActionCode =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'READ'
  | 'STATUS_CHANGE'
  | 'UPLOAD'
  | 'DOWNLOAD'
  | 'PROCESS_DOCUMENT'
  | 'AI_QUERY'
  | 'SIGN'
  | 'ATTACH'
  | 'DETACH'

export interface AuditActor {
  id: number
  name: string | null
  lastName: string | null
  email: string | null
}

export interface AuditHistoryEntry {
  id: number
  entity: string
  entityId: string | null
  action: AuditActionCode
  actionLabel: string | null
  description: string | null
  payload: string | null
  userName: string | null
  userId: number | null
  patientId: number | null
  caseFileId: number | null
  createdAt: string
  user?: AuditActor | null
}

export interface PaginatedAuditResponse<T> {
  data: T[]
  total: number
  limit: number
  offset: number
}

/** Sujeto del historial: define el endpoint `/audit/history/<subject>/:id`. */
export type AuditHistorySubject = 'patients' | 'case-files' | 'documents'

export interface AttendedPatientsByUser {
  userId: number
  userName: string
  patients: number
  actions: number
}

export interface AttendedPatientRow {
  patientId: number
  firstName: string | null
  lastName: string | null
  documentNumber: string | null
  firstActionAt: string
  lastActionAt: string
  actions: number
  userNames: string | null
}

export interface AttendedPatientsSummary {
  dateFrom: string
  dateTo: string
  totalPatients: number
  newPatients: number
  byUser: AttendedPatientsByUser[]
  byDay: { day: string; patients: number }[]
  patients: AttendedPatientRow[]
  patientsTruncated: boolean
}
