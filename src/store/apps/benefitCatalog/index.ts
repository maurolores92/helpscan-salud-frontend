import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { withApiError } from 'src/store/apiThunkErrors'
import {
  BenefitType,
  BenefitTypePayload,
  CatalogSeedResult,
  ClinicalDocumentType,
  ClinicalDocumentTypePayload
} from 'src/types/apps/benefitCatalogTypes'

export interface BenefitCatalogState {
  documentTypes: ClinicalDocumentType[]
  benefitTypes: BenefitType[]
  loadingDocumentTypes: boolean
  loadingBenefitTypes: boolean
  submitting: boolean
}

const initialState: BenefitCatalogState = {
  documentTypes: [],
  benefitTypes: [],
  loadingDocumentTypes: false,
  loadingBenefitTypes: false,
  submitting: false
}

// ── Tipos de documento ───────────────────────────────────────────────────────
export const fetchDocumentTypes = createAsyncThunk(
  'benefitCatalog/fetchDocumentTypes',
  withApiError<void, ClinicalDocumentType[]>(() => apiConnector.get<ClinicalDocumentType[]>('/clinical-document-types'))
)

export const createDocumentType = createAsyncThunk(
  'benefitCatalog/createDocumentType',
  withApiError((payload: ClinicalDocumentTypePayload) =>
    apiConnector.post<ClinicalDocumentType>('/clinical-document-types', payload)
  )
)

export const updateDocumentType = createAsyncThunk(
  'benefitCatalog/updateDocumentType',
  withApiError(({ id, data }: { id: number; data: Partial<ClinicalDocumentTypePayload> }) =>
    apiConnector.patch<ClinicalDocumentType>(`/clinical-document-types/${id}`, data)
  )
)

export const deleteDocumentType = createAsyncThunk(
  'benefitCatalog/deleteDocumentType',
  withApiError(async (id: number) => {
    await apiConnector.remove(`/clinical-document-types/${id}`)

    return id
  })
)

// ── Tipos de prestación ──────────────────────────────────────────────────────
export const fetchBenefitTypes = createAsyncThunk(
  'benefitCatalog/fetchBenefitTypes',
  withApiError<void, BenefitType[]>(() => apiConnector.get<BenefitType[]>('/benefit-types'))
)

export const createBenefitType = createAsyncThunk(
  'benefitCatalog/createBenefitType',
  withApiError((payload: BenefitTypePayload) => apiConnector.post<BenefitType>('/benefit-types', payload))
)

export const updateBenefitType = createAsyncThunk(
  'benefitCatalog/updateBenefitType',
  withApiError(({ id, data }: { id: number; data: Partial<BenefitTypePayload> }) =>
    apiConnector.patch<BenefitType>(`/benefit-types/${id}`, data)
  )
)

export const deleteBenefitType = createAsyncThunk(
  'benefitCatalog/deleteBenefitType',
  withApiError(async (id: number) => {
    await apiConnector.remove(`/benefit-types/${id}`)

    return id
  })
)

/** Carga el catálogo sugerido (IOMA) sin duplicar lo existente. */
export const seedCatalogDefaults = createAsyncThunk(
  'benefitCatalog/seedDefaults',
  withApiError<void, CatalogSeedResult>(() => apiConnector.post<CatalogSeedResult>('/benefit-types/seed-defaults', {}))
)

const SUBMIT_THUNKS = [
  createDocumentType,
  updateDocumentType,
  createBenefitType,
  updateBenefitType,
  seedCatalogDefaults
]

const benefitCatalogSlice = createSlice({
  name: 'benefitCatalog',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchDocumentTypes.pending, state => {
        state.loadingDocumentTypes = true
      })
      .addCase(fetchDocumentTypes.fulfilled, (state, action) => {
        state.loadingDocumentTypes = false
        state.documentTypes = action.payload ?? []
      })
      .addCase(fetchDocumentTypes.rejected, state => {
        state.loadingDocumentTypes = false
      })
      .addCase(fetchBenefitTypes.pending, state => {
        state.loadingBenefitTypes = true
      })
      .addCase(fetchBenefitTypes.fulfilled, (state, action) => {
        state.loadingBenefitTypes = false
        state.benefitTypes = action.payload ?? []
      })
      .addCase(fetchBenefitTypes.rejected, state => {
        state.loadingBenefitTypes = false
      })
      .addCase(deleteDocumentType.fulfilled, (state, action) => {
        state.documentTypes = state.documentTypes.filter(type => type.id !== action.payload)
      })
      .addCase(deleteBenefitType.fulfilled, (state, action) => {
        state.benefitTypes = state.benefitTypes.filter(type => type.id !== action.payload)
      })
      .addMatcher(
        action => SUBMIT_THUNKS.some(thunk => thunk.pending.type === action.type),
        state => {
          state.submitting = true
        }
      )
      .addMatcher(
        action => SUBMIT_THUNKS.some(thunk => [thunk.fulfilled.type, thunk.rejected.type].includes(action.type)),
        state => {
          state.submitting = false
        }
      )
  }
})

export default benefitCatalogSlice.reducer
