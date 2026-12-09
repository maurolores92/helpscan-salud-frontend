import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { removeEmptyParams, withApiError } from 'src/store/apiThunkErrors'
import {
  CaseFileDetail,
  CaseFileListItem,
  CaseFilePageSelection,
  CaseFilePageSelectionPayload,
  CaseFilePayload,
  CaseFilesListResponse,
  CaseFileUpdatePayload,
  ChecklistProgress,
  FetchCaseFilesParams,
  GeneratedCaseFileDocument
} from 'src/types/apps/caseFileTypes'
import { DocumentItem } from 'src/types/apps/documentTypes'

export interface CaseFilesState {
  data: CaseFileListItem[]
  total: number
  loading: boolean
  submitting: boolean
}

const initialState: CaseFilesState = {
  data: [],
  total: 0,
  loading: false,
  submitting: false
}

export const fetchCaseFiles = createAsyncThunk(
  'caseFiles/fetchAll',
  withApiError((params: FetchCaseFilesParams) =>
    apiConnector.get<CaseFilesListResponse>('/case-files', removeEmptyParams(params))
  )
)

export const fetchCaseFileById = createAsyncThunk(
  'caseFiles/fetchById',
  withApiError((id: number) => apiConnector.get<CaseFileDetail>(`/case-files/${id}`))
)

export const createCaseFile = createAsyncThunk(
  'caseFiles/create',
  withApiError((payload: CaseFilePayload) => apiConnector.post<{ id: number }>('/case-files', payload))
)

export const updateCaseFile = createAsyncThunk(
  'caseFiles/update',
  withApiError(({ id, data }: { id: number; data: CaseFileUpdatePayload }) =>
    apiConnector.patch(`/case-files/${id}`, data)
  )
)

export const deleteCaseFile = createAsyncThunk(
  'caseFiles/delete',
  withApiError(async (id: number) => {
    await apiConnector.remove(`/case-files/${id}`)

    return id
  })
)

export const attachCaseFileDocument = createAsyncThunk(
  'caseFiles/attachDocument',
  withApiError(({ caseFileId, requirementId, documentId }: { caseFileId: number; requirementId: number; documentId: number }) =>
    apiConnector.post<{ attachmentId: number; progress: ChecklistProgress }>(`/case-files/${caseFileId}/documents`, {
      requirementId,
      documentId
    })
  )
)

/** Adjunta varios documentos a un requisito y confirma su tipo de documento. */
export const attachCaseFileDocuments = createAsyncThunk(
  'caseFiles/attachDocuments',
  withApiError(({ caseFileId, requirementId, documentIds }: { caseFileId: number; requirementId: number; documentIds: number[] }) =>
    apiConnector.post<{ attached: number; alreadyAttached: number; progress: ChecklistProgress }>(
      `/case-files/${caseFileId}/documents/bulk`,
      { requirementId, documentIds }
    )
  )
)

export const detachCaseFileDocument = createAsyncThunk(
  'caseFiles/detachDocument',
  withApiError(({ caseFileId, attachmentId }: { caseFileId: number; attachmentId: number }) =>
    apiConnector.remove<{ progress: ChecklistProgress }>(`/case-files/${caseFileId}/documents/${attachmentId}`)
  )
)

/** Expedientes en curso para un selector (no modifica el listado del módulo). */
/** Hojas de un lote ya asociadas a tipos de documento del expediente. */
export const fetchCaseFilePageSelections = createAsyncThunk(
  'caseFiles/fetchPageSelections',
  withApiError(({ caseFileId, documentId }: { caseFileId: number; documentId: number }) =>
    apiConnector.get<CaseFilePageSelection[]>(`/case-files/${caseFileId}/page-selections`, { documentId })
  )
)

/** Guarda qué hojas del lote corresponden a cada tipo de documento (no genera archivos). */
export const saveCaseFilePageSelections = createAsyncThunk(
  'caseFiles/savePageSelections',
  withApiError(
    ({ caseFileId, documentId, selections }: { caseFileId: number; documentId: number; selections: CaseFilePageSelectionPayload[] }) =>
      apiConnector.put<{ selections: CaseFilePageSelection[]; progress: ChecklistProgress }>(
        `/case-files/${caseFileId}/page-selections`,
        { documentId, selections }
      )
  )
)

/** Expediente completo: genera los PDFs de cada tipo a partir de las hojas asociadas. */
export const generateCaseFileDocuments = createAsyncThunk(
  'caseFiles/generateDocuments',
  withApiError((caseFileId: number) =>
    apiConnector.post<{ documents: GeneratedCaseFileDocument[] }>(`/case-files/${caseFileId}/generate-documents`, {})
  )
)

export const searchCaseFileOptions = createAsyncThunk(
  'caseFiles/searchOptions',
  withApiError(async (search: string) => {
    const response = await apiConnector.get<CaseFilesListResponse>(
      '/case-files',
      removeEmptyParams({ search, status: 'IN_PROGRESS', limit: 20 })
    )

    return response.data ?? []
  })
)

/** Expedientes de un paciente para un selector (no modifica el listado del módulo). */
export const fetchPatientCaseFileOptions = createAsyncThunk(
  'caseFiles/patientOptions',
  withApiError(async (patientId: number) => {
    const response = await apiConnector.get<CaseFilesListResponse>('/case-files', { patientId, limit: 50 })

    return response.data ?? []
  })
)

/** Expedientes donde ya está el documento (adjunto, con hojas asociadas o en documentos generados de él). */
export const fetchDocumentCaseFiles = createAsyncThunk(
  'caseFiles/documentCaseFiles',
  withApiError(async (documentId: number) => {
    const response = await apiConnector.get<CaseFilesListResponse>('/case-files', { documentId, limit: 20 })

    return response.data ?? []
  })
)

/** Documentos de la institución para vincular a un requisito (no modifica el listado de Documentos). */
export const searchAttachableDocuments = createAsyncThunk(
  'caseFiles/searchAttachableDocuments',
  withApiError(async (search: string) => {
    const response = await apiConnector.get<{ data: DocumentItem[] }>('/documents', removeEmptyParams({ search, limit: 25 }))

    return response.data ?? []
  })
)

/** Sube un PDF a Documentos y devuelve su id para adjuntarlo a un requisito. */
export const uploadCaseFilePdf = createAsyncThunk(
  'caseFiles/uploadPdf',
  withApiError(async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    return (await apiConnector.sendFile('/documents/upload', formData)) as { id: number; originalName: string }
  })
)

const caseFilesSlice = createSlice({
  name: 'caseFiles',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchCaseFiles.pending, state => {
        state.loading = true
      })
      .addCase(fetchCaseFiles.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload?.data ?? []
        state.total = action.payload?.total ?? 0
      })
      .addCase(fetchCaseFiles.rejected, state => {
        state.loading = false
      })
      .addCase(deleteCaseFile.fulfilled, (state, action) => {
        state.data = state.data.filter(caseFile => caseFile.id !== action.payload)
        state.total = Math.max(0, state.total - 1)
      })
      .addMatcher(
        action => [createCaseFile.pending.type, updateCaseFile.pending.type].includes(action.type),
        state => {
          state.submitting = true
        }
      )
      .addMatcher(
        action =>
          [
            createCaseFile.fulfilled.type,
            createCaseFile.rejected.type,
            updateCaseFile.fulfilled.type,
            updateCaseFile.rejected.type
          ].includes(action.type),
        state => {
          state.submitting = false
        }
      )
  }
})

export default caseFilesSlice.reducer
