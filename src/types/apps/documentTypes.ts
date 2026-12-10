import type { DocumentSignatureInfo } from './documentSignatureTypes'

export type DocumentSource = 'APP_UPLOAD' | 'FTP' | 'EMAIL' | 'WHATSAPP' | 'TELEGRAM'

export type DocumentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'PENDING_APPROVAL'
  | 'VALIDATED'
  | 'REJECTED'
  | 'PROCESSED'
  | 'ERROR'

export interface DocumentUserRef {
  id: number
  name?: string | null
  lastName?: string | null
  username?: string | null
  email?: string | null
  status?: string
}

export interface DocumentItem {
  id: number
  companyId: number
  originalName: string
  fileName: string
  filePath: string
  fileSize: number
  mimeType: string
  fileHash?: string | null
  pageCount?: number | null
  /** Hojas del documento ya asociadas a expedientes (selecciones o documentos generados). */
  assignedPageCount?: number | string | null
  /** Hojas descartadas del lote (descarte lógico: el PDF no se modifica). */
  discardedPages?: number[] | null
  /** Si tiene valor, el PDF está firmado electrónicamente y bloqueado. */
  signedAt?: string | null
  signatureInfo?: DocumentSignatureInfo | null
  source: DocumentSource
  sourceEmailId?: number | null
  ftpDeviceId?: number | null
  ftpDeviceName?: string | null
  status: DocumentStatus
  documentType?: string | null
  title?: string | null
  summary?: string | null
  documentDate?: string | null
  tags?: string[] | null

  /** Datos clave libres detectados por la IA (clave snake_case → valor). */
  extractedData?: Record<string, any> | null
  rawText?: string | null
  aiConfidence?: number | null
  extractionEngine?: string | null
  processedAt?: string | null
  errorMessage?: string | null
  userId?: number | null
  user?: DocumentUserRef | null
  validatedByUserId?: number | null
  validatedAt?: string | null
  validatedBy?: DocumentUserRef | null
  validationNotes?: string | null
  patientId?: number | null
  /** Paciente asociado (incluido en el listado). */
  patient?: DocumentPatientRef | null
  /** Paciente sugerido por la IA (encontrado o creado a partir del documento), pendiente de confirmar. */
  suggestedPatientId?: number | null
  suggestedPatient?: DocumentPatientRef | null
  patientMatch?: PatientMatchInfo | null
  /** Datos del paciente leídos en el documento por la IA (para precargar el alta del paciente). */
  detectedPatient?: DetectedPatientData | null
  /** Tipo de documento confirmado (al soltarlo en un requisito del expediente o al separar hojas). */
  clinicalDocumentType?: { id: number; name: string } | null
  parentDocumentId?: number | null
  sourcePages?: number[] | null
  clinicalDocumentTypeId?: number | null
  createdAt: string
  updatedAt: string
}

export interface DocumentPatientRef {
  id: number
  firstName: string
  lastName: string
  documentType?: string | null
  documentNumber?: string | null
}

export type PatientMatchMethod = 'document_number' | 'affiliate_number' | 'clinical_record_number' | 'name' | 'created'

export interface PatientMatchInfo {
  method: PatientMatchMethod
  createdPatient: boolean
  documentNumberMismatch: boolean
}

export interface DocumentFacet {
  value: string
  count: number
}

export interface DocumentFacets {
  documentTypes: DocumentFacet[]
  statuses: DocumentFacet[]
  sources: DocumentFacet[]
}

export interface ValidateDocumentPayload {
  id: number
  documentType?: string
  title?: string
  summary?: string
  documentDate?: string
  tags?: string[]
  extractedData?: Record<string, any>
  validationNotes?: string
}

export interface RejectDocumentPayload {
  id: number
  reason: string
}

/** `inbox`: solo documentos por clasificar; `all`: todos. */
export type DocumentListScope = 'inbox' | 'all'

export interface FetchDocumentParams {
  scope?: DocumentListScope
  page?: number
  limit?: number
  status?: string
  source?: string
  search?: string
  documentType?: string
  userId?: number
  dateFrom?: string
  dateTo?: string
}

/** Paciente leído en el documento por la IA (campos tal como los normaliza el backend). */
export interface DetectedPatientData {
  lastName: string | null
  firstName: string | null
  documentType: string | null
  documentNumber: string | null
  birthDate: string | null
  affiliateNumber: string | null
  healthInsurer: string | null
  clinicalRecordNumber: string | null
}
