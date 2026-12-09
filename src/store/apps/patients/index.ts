import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { removeEmptyParams, withApiError } from 'src/store/apiThunkErrors'
import {
  FetchPatientsParams,
  Patient,
  PatientListItem,
  PatientPayload,
  PatientsListResponse
} from 'src/types/apps/patientTypes'

export interface PatientsState {
  data: PatientListItem[]
  total: number
  loading: boolean
  submitting: boolean
  error: string | null
}

const initialState: PatientsState = {
  data: [],
  total: 0,
  loading: false,
  submitting: false,
  error: null
}

export const fetchPatients = createAsyncThunk('patients/fetchAll', async (params: FetchPatientsParams = {}) => {
  return apiConnector.get<PatientsListResponse>('/patients', removeEmptyParams(params))
})

/** Búsqueda liviana para selectores (no modifica el listado del módulo). */
export const searchPatientOptions = createAsyncThunk(
  'patients/searchOptions',
  withApiError(async (search: string) => {
    const response = await apiConnector.get<PatientsListResponse>('/patients', removeEmptyParams({ search, isActive: true, limit: 20 }))

    return response.data ?? []
  })
)

export const fetchPatientById = createAsyncThunk(
  'patients/fetchById',
  withApiError((id: number) => apiConnector.get<Patient>(`/patients/${id}`))
)

export const createPatient = createAsyncThunk(
  'patients/create',
  withApiError((payload: PatientPayload) => apiConnector.post<Patient>('/patients', payload))
)

export const updatePatient = createAsyncThunk(
  'patients/update',
  withApiError(({ id, data }: { id: number; data: PatientPayload }) =>
    apiConnector.patch<Patient>(`/patients/${id}`, data)
  )
)

export const deletePatient = createAsyncThunk(
  'patients/delete',
  withApiError(async (id: number) => {
    await apiConnector.remove(`/patients/${id}`)

    return id
  })
)

const patientsSlice = createSlice({
  name: 'patients',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchPatients.pending, state => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPatients.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload?.data ?? []
        state.total = action.payload?.total ?? 0
      })
      .addCase(fetchPatients.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Error al cargar pacientes'
      })
      .addCase(deletePatient.fulfilled, (state, action) => {
        state.data = state.data.filter(patient => patient.id !== action.payload)
        state.total = Math.max(0, state.total - 1)
      })
      .addMatcher(
        action => [createPatient.pending.type, updatePatient.pending.type].includes(action.type),
        state => {
          state.submitting = true
        }
      )
      .addMatcher(
        action =>
          [
            createPatient.fulfilled.type,
            createPatient.rejected.type,
            updatePatient.fulfilled.type,
            updatePatient.rejected.type
          ].includes(action.type),
        state => {
          state.submitting = false
        }
      )
  }
})

export default patientsSlice.reducer
