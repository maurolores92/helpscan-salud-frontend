import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import { Dispatch } from 'redux'
import apiConnector from 'src/services/api.service'
import {
  DocumentFacet,
  DocumentFacets,
  DocumentItem,
  DocumentListScope,
  DocumentUserRef,
  FetchDocumentParams,
  RejectDocumentPayload,
  ValidateDocumentPayload
} from 'src/types/apps/documentTypes'

export * from 'src/types/apps/documentTypes'

interface Redux {
  getState: any
  dispatch: Dispatch<any>
}

const removeEmptyParams = (params: Record<string, any>) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null))

export const fetchDocuments = createAsyncThunk('documents/fetchDocuments', async (params: FetchDocumentParams = {}) => {
  const response: any = await apiConnector.get('/documents', removeEmptyParams(params))

  return response
})

/** Filtros disponibles para la pestaña activa (en "Por clasificar" solo cuenta la bandeja). */
export const fetchDocumentFacets = createAsyncThunk(
  'documents/fetchDocumentFacets',
  async (scope: DocumentListScope | undefined, { getState }: Redux) => {
    // Sin pestaña explícita (refresco tras validar o borrar) se mantiene la última consultada.
    const effectiveScope: DocumentListScope = scope ?? getState().documents.facetsScope ?? 'all'
    const response = await apiConnector.get<DocumentFacets>('/documents/facets', { scope: effectiveScope })

    return { ...response, scope: effectiveScope }
  }
)

export const fetchDocumentUploaders = createAsyncThunk('documents/fetchDocumentUploaders', async () => {
  const response = await apiConnector.get<DocumentUserRef[]>('/documents/uploaders')

  return Array.isArray(response) ? response : []
})

export const fetchDocumentById = createAsyncThunk('documents/fetchDocumentById', async (id: number) => {
  const response = await apiConnector.get<DocumentItem>(`/documents/${id}`)

  return response
})

export const uploadDocument = createAsyncThunk('documents/uploadDocument', async (formData: FormData) => {
  const response = await apiConnector.sendFile('/documents/upload', formData)

  return response
})

export const uploadMultipleDocuments = createAsyncThunk(
  'documents/uploadMultipleDocuments',
  async (formData: FormData) => {
    const response = await apiConnector.sendFile('/documents/upload-multiple', formData)

    return response
  }
)

export const syncFtpDocuments = createAsyncThunk('documents/syncFtpDocuments', async () => {
  const response = await apiConnector.post('/documents/sync-ftp', {})

  return response
})

export const reprocessDocument = createAsyncThunk('documents/reprocessDocument', async (id: number) => {
  const response = await apiConnector.post(`/documents/${id}/reprocess`, {})

  return response
})

export const deleteDocument = createAsyncThunk('documents/deleteDocument', async (id: number, { dispatch }: Redux) => {
  const response = await apiConnector.remove(`/documents/${id}`)
  dispatch(fetchDocumentFacets(undefined))

  return response
})

export const deleteMultipleDocuments = createAsyncThunk(
  'documents/deleteMultipleDocuments',
  async (ids: number[], { dispatch }: Redux) => {
    const response: any = await apiConnector.post('/documents/bulk-delete', { ids })
    dispatch(fetchDocumentFacets(undefined))

    return response
  }
)

export const validateDocument = createAsyncThunk(
  'documents/validateDocument',
  async ({ id, ...dto }: ValidateDocumentPayload, { dispatch }: Redux) => {
    const response: any = await apiConnector.patch(`/documents/${id}/validate`, dto)
    dispatch(fetchDocumentFacets(undefined))

    return response
  }
)

export const rejectDocument = createAsyncThunk(
  'documents/rejectDocument',
  async ({ id, reason }: RejectDocumentPayload, { dispatch }: Redux) => {
    const response: any = await apiConnector.patch(`/documents/${id}/reject`, { reason })
    dispatch(fetchDocumentFacets(undefined))

    return response
  }
)

const initialState = {
  data: [] as DocumentItem[],
  facets: [] as DocumentFacet[],
  facetsScope: 'all' as DocumentListScope,
  statusFacets: [] as DocumentFacet[],
  sourceFacets: [] as DocumentFacet[],
  uploaders: [] as DocumentUserRef[],
  total: 0,
  params: {
    page: 1,
    limit: 10,
    search: '',
    status: '',
    source: '',
    documentType: '',
    dateFrom: '',
    dateTo: ''
  },
  loading: false,
  uploading: false,
  syncingFtp: false,
  validating: false,
  reprocessingId: null as number | null,
  selectedDocument: null as DocumentItem | null,
  error: null as string | null
}

type DocumentsState = typeof initialState

/** Reemplaza el documento actualizado en el listado y en la selección actual. */
const applyUpdatedDocument = (state: DocumentsState, action: PayloadAction<any>) => {
  state.validating = false
  const updatedDoc: DocumentItem | undefined = action.payload?.document
  if (!updatedDoc) return
  state.data = state.data.map(d => (d.id === updatedDoc.id ? updatedDoc : d))
  if (state.selectedDocument?.id === updatedDoc.id) {
    state.selectedDocument = updatedDoc
  }
}

export const appDocumentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    setSelectedDocument: (state, action) => {
      state.selectedDocument = action.payload
    },
    setParams: (state, action) => {
      state.params = { ...state.params, ...action.payload }
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchDocuments.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDocuments.fulfilled, (state, action: any) => {
        state.loading = false
        state.data = action.payload?.data || []
        state.total = action.payload?.meta?.totalItems || 0
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message || 'Error al cargar documentos'
      })
      .addCase(fetchDocumentFacets.fulfilled, (state, action: any) => {
        state.facets = action.payload?.documentTypes || []
        state.facetsScope = action.payload?.scope ?? state.facetsScope
        state.statusFacets = action.payload?.statuses || []
        state.sourceFacets = action.payload?.sources || []
      })
      .addCase(fetchDocumentUploaders.fulfilled, (state, action: any) => {
        state.uploaders = Array.isArray(action.payload) ? action.payload : []
      })
      .addCase(fetchDocumentById.fulfilled, (state, action: any) => {
        state.selectedDocument = action.payload
      })
      .addCase(uploadDocument.pending, state => {
        state.uploading = true
      })
      .addCase(uploadDocument.fulfilled, state => {
        state.uploading = false
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.uploading = false
        state.error = action.error.message || 'Error al subir documento'
      })
      .addCase(uploadMultipleDocuments.pending, state => {
        state.uploading = true
      })
      .addCase(uploadMultipleDocuments.fulfilled, state => {
        state.uploading = false
      })
      .addCase(uploadMultipleDocuments.rejected, (state, action) => {
        state.uploading = false
        state.error = action.error.message || 'Error al subir documentos'
      })
      .addCase(syncFtpDocuments.pending, state => {
        state.syncingFtp = true
      })
      .addCase(syncFtpDocuments.fulfilled, state => {
        state.syncingFtp = false
      })
      .addCase(syncFtpDocuments.rejected, (state, action) => {
        state.syncingFtp = false
        state.error = action.error.message || 'Error al sincronizar bandeja'
      })
      .addCase(reprocessDocument.pending, (state, action) => {
        state.reprocessingId = action.meta.arg
      })
      .addCase(reprocessDocument.fulfilled, state => {
        state.reprocessingId = null
      })
      .addCase(reprocessDocument.rejected, state => {
        state.reprocessingId = null
      })
      .addCase(validateDocument.pending, state => {
        state.validating = true
      })
      .addCase(validateDocument.fulfilled, applyUpdatedDocument)
      .addCase(validateDocument.rejected, (state, action) => {
        state.validating = false
        state.error = action.error.message || 'Error al validar documento'
      })
      .addCase(rejectDocument.pending, state => {
        state.validating = true
      })
      .addCase(rejectDocument.fulfilled, applyUpdatedDocument)
      .addCase(rejectDocument.rejected, (state, action) => {
        state.validating = false
        state.error = action.error.message || 'Error al rechazar documento'
      })
  }
})

export const { setSelectedDocument, setParams } = appDocumentsSlice.actions

export default appDocumentsSlice.reducer
