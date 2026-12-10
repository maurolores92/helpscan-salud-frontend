import type { DocumentSignatureInfo } from './documentSignatureTypes'
import { CaseFileOutputMode } from './benefitCatalogTypes'

export type CaseFileStatus = 'IN_PROGRESS' | 'COMPLETE'

export const CASE_FILE_STATUS_LABELS: Record<CaseFileStatus, string> = {
  IN_PROGRESS: 'En curso',
  COMPLETE: 'Completo'
}

export interface ChecklistProgress {
  requiredTotal: number
  requiredFulfilled: number
  optionalTotal: number
  optionalFulfilled: number
  percent: number
  isComplete: boolean
  missingRequirementIds: number[]
}

export interface CaseFilePatientSummary {
  id: number
  lastName: string
  firstName: string
  documentType: string
  documentNumber: string | null
  healthInsurer: string | null
  affiliateNumber: string | null
}

export interface CaseFileListItem {
  id: number
  patientId: number
  benefitTypeId: number
  serviceDateFrom: string | null
  serviceDateTo: string | null
  authorizationNumber: string | null
  status: CaseFileStatus
  completedAt: string | null
  createdAt: string
  updatedAt: string
  patient: CaseFilePatientSummary
  benefitType: { id: number; name: string }
  progress: ChecklistProgress
}

export interface CaseFileAttachedDocument {
  id: number
  title: string | null
  originalName: string
  documentType: string | null
  pageCount: number | null
  status: string
  createdAt: string
  /** Si tiene valor, el PDF está firmado electrónicamente y bloqueado. */
  signedAt?: string | null
  signatureInfo?: DocumentSignatureInfo | null
}

export interface CaseFileAttachment {
  id: number
  position: number
  pageFrom: number | null
  pageTo: number | null
  /** Hojas del lote asociadas a este tipo, todavía sin generar como documento propio. */
  pages: number[] | null
  title: string | null
  createdAt: string
  document: CaseFileAttachedDocument | null
}

/** Hojas de un lote asociadas a un requisito (tipo de documento) del expediente. */
export interface CaseFilePageSelection {
  id: number
  requirementId: number
  pages: number[]
  title: string | null
}

export type CaseFilePageSelectionPayload = Omit<CaseFilePageSelection, 'id'>

export interface GeneratedCaseFileDocument {
  requirementId: number
  documentId: number
  title: string
  pageCount: number
}

export interface CaseFileChecklistItem {
  requirementId: number
  position: number
  documentTypeId: number
  documentTypeName: string
  isRequired: boolean
  allowMultiple: boolean
  notes: string | null
  isFulfilled: boolean
  attachments: CaseFileAttachment[]
}

export interface CaseFileDetail extends Omit<CaseFileListItem, 'benefitType' | 'progress'> {
  notes: string | null
  benefitType: { id: number; name: string; healthInsurer: string | null; outputMode: CaseFileOutputMode }
  checklist: CaseFileChecklistItem[]
  progress: ChecklistProgress
  /** Selecciones de hojas pendientes de generar como documentos. */
  pendingSelectionCount: number
}

export interface CaseFilePayload {
  patientId: number
  benefitTypeId: number
  serviceDateFrom?: string | null
  serviceDateTo?: string | null
  authorizationNumber?: string | null
  notes?: string | null
}

export type CaseFileUpdatePayload = Omit<CaseFilePayload, 'patientId' | 'benefitTypeId'>

export interface FetchCaseFilesParams {
  search?: string
  patientId?: number
  benefitTypeId?: number
  status?: CaseFileStatus | ''
  page?: number
  limit?: number
}

export interface CaseFilesListResponse {
  data: CaseFileListItem[]
  total: number
  page: number
  limit: number
}
