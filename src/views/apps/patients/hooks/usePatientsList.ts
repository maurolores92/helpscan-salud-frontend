import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { deletePatient, fetchPatients } from 'src/store/apps/patients'
import { PatientListItem } from 'src/types/apps/patientTypes'

export type PatientStatusFilter = 'active' | 'inactive' | 'all'

const STATUS_TO_PARAM: Record<PatientStatusFilter, boolean | undefined> = {
  active: true,
  inactive: false,
  all: undefined
}

/** Listado paginado de pacientes: búsqueda, filtro de estado, alta/edición y baja. */
export const usePatientsList = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { data, total, loading } = useSelector((state: RootState) => state.patients)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<PatientStatusFilter>('active')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [patientToDelete, setPatientToDelete] = useState<PatientListItem | null>(null)

  const loadPatients = useCallback(() => {
    dispatch(
      fetchPatients({
        search,
        isActive: STATUS_TO_PARAM[status],
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize
      })
    )
  }, [dispatch, search, status, paginationModel])

  useEffect(() => {
    loadPatients()
  }, [loadPatients])

  const resetToFirstPage = () => setPaginationModel(prev => ({ ...prev, page: 0 }))

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [])

  const handleStatusChange = (value: PatientStatusFilter) => {
    setStatus(value)
    resetToFirstPage()
  }

  const openCreate = () => {
    setEditingId(null)
    setFormOpen(true)
  }

  const openEdit = (patient: PatientListItem) => {
    setEditingId(patient.id)
    setFormOpen(true)
  }

  const closeForm = () => setFormOpen(false)

  const handleSaved = () => {
    setFormOpen(false)
    loadPatients()
  }

  const handleDeleteConfirm = async () => {
    if (!patientToDelete) return
    try {
      await dispatch(deletePatient(patientToDelete.id)).unwrap()
      toast.success('Paciente eliminado correctamente')
      loadPatients()
    } catch (err) {
      toast.error((err as { message?: string })?.message || 'No se pudo eliminar el paciente')
    } finally {
      setPatientToDelete(null)
    }
  }

  return {
    data,
    total,
    loading,
    search,
    handleSearchChange,
    status,
    handleStatusChange,
    paginationModel,
    setPaginationModel,
    formOpen,
    editingId,
    openCreate,
    openEdit,
    closeForm,
    handleSaved,
    patientToDelete,
    setPatientToDelete,
    handleDeleteConfirm
  }
}
