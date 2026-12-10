import { createAsyncThunk } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { withApiError } from 'src/store/apiThunkErrors'
import { DocumentItem } from 'src/types/apps/documentTypes'
import {
  DocumentBundleMode,
  DocumentPageStatus,
  SplitDocumentResponse,
  SplitSegmentPayload,
  SplitSuggestionResponse
} from 'src/types/apps/documentToolsTypes'

/**
 * Herramientas sobre PDFs (separar por hojas y armar entregas).
 * Son operaciones puntuales sin estado compartido: solo thunks, sin slice.
 */

export const splitDocument = createAsyncThunk(
  'documentTools/split',
  withApiError(({ documentId, segments }: { documentId: number; segments: SplitSegmentPayload[] }) =>
    apiConnector.post<SplitDocumentResponse>(`/document-tools/${documentId}/split`, { segments })
  )
)

/** La IA lee el encabezado de cada hoja y sugiere cómo separar el PDF (puede tardar en lotes grandes). */
export const suggestSplitGroups = createAsyncThunk(
  'documentTools/suggestSplit',
  withApiError((documentId: number) =>
    apiConnector.post<SplitSuggestionResponse>(`/document-tools/${documentId}/split-suggestion`, {})
  )
)

/** Hojas descartadas del lote y hojas ya usadas en expedientes o documentos generados. */
export const fetchDocumentPageStatus = createAsyncThunk(
  'documentTools/fetchPageStatus',
  withApiError((documentId: number) => apiConnector.get<DocumentPageStatus>(`/document-tools/${documentId}/page-status`))
)

/** Reemplaza la lista de hojas descartadas (las que no estén en `pages` quedan restauradas). */
export const updateDiscardedPages = createAsyncThunk(
  'documentTools/updateDiscardedPages',
  withApiError(({ documentId, pages }: { documentId: number; pages: number[] }) =>
    apiConnector.put<DocumentPageStatus>(`/document-tools/${documentId}/discarded-pages`, { pages })
  )
)

/** Asocia (o desasocia, con null) varios documentos a un paciente. */
export const assignDocumentsPatient = createAsyncThunk(
  'documentTools/assignPatient',
  withApiError(({ documentIds, patientId }: { documentIds: number[]; patientId: number | null }) =>
    apiConnector.post<{ updated: number; patient: { id: number; firstName: string; lastName: string } | null }>(
      '/document-tools/assign-patient',
      { documentIds, patientId }
    )
  )
)

/** Confirma el paciente sugerido por la IA en los documentos indicados. */
export const acceptPatientSuggestions = createAsyncThunk(
  'documentTools/acceptPatientSuggestions',
  withApiError((documentIds: number[]) =>
    apiConnector.post<{ accepted: number }>('/document-tools/patient-suggestions/accept', { documentIds })
  )
)

/** Descarta el paciente sugerido por la IA en los documentos indicados. */
export const dismissPatientSuggestions = createAsyncThunk(
  'documentTools/dismissPatientSuggestions',
  withApiError((documentIds: number[]) =>
    apiConnector.post<{ dismissed: number }>('/document-tools/patient-suggestions/dismiss', { documentIds })
  )
)

export const downloadDocumentBundle = createAsyncThunk(
  'documentTools/downloadBundle',
  withApiError(({ ids, mode, name }: { ids: number[]; mode: DocumentBundleMode; name: string }) =>
    apiConnector.downloadFile('/document-tools/bundle', `${name}.${mode === 'ZIP' ? 'zip' : 'pdf'}`, {
      ids: ids.join(','),
      mode,
      name
    })
  )
)

/** Carga varios documentos por id (para armar una entrega a partir de una selección). */
export const fetchDocumentsByIds = createAsyncThunk(
  'documentTools/fetchByIds',
  withApiError((ids: number[]) =>
    Promise.all(ids.map(id => apiConnector.get<DocumentItem>(`/documents/${id}`)))
  )
)
