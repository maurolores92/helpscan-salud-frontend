import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { fetchPatientById, updatePatient } from 'src/store/apps/patients'
import { Patient } from 'src/types/apps/patientTypes'

interface LoadError {
  patientId: number
  message: string
}

/** Ficha completa de un paciente, con activación / desactivación. */
export const usePatientDetail = (patientId: number | null) => {
  const dispatch = useDispatch<AppDispatch>()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [loadError, setLoadError] = useState<LoadError | null>(null)
  const [togglingStatus, setTogglingStatus] = useState(false)

  useEffect(() => {
    if (!patientId) return
    let cancelled = false

    dispatch(fetchPatientById(patientId))
      .unwrap()
      .then(fetched => !cancelled && setPatient(fetched))
      .catch(() => !cancelled && setLoadError({ patientId, message: 'No se pudo cargar el paciente o no tenés acceso' }))

    return () => {
      cancelled = true
    }
  }, [dispatch, patientId])

  const error = !patientId ? 'Paciente no encontrado' : loadError?.patientId === patientId ? loadError.message : null
  const loading = !error && patient?.id !== patientId

  const toggleActive = async () => {
    if (!patient) return
    setTogglingStatus(true)
    try {
      const updated = await dispatch(updatePatient({ id: patient.id, data: { isActive: !patient.isActive } })).unwrap()
      setPatient(updated)
      toast.success(updated.isActive ? 'Paciente reactivado' : 'Paciente marcado como inactivo')
    } catch (err) {
      toast.error((err as { message?: string })?.message || 'No se pudo cambiar el estado del paciente')
    } finally {
      setTogglingStatus(false)
    }
  }

  return { patient: loading ? null : patient, setPatient, loading, error, togglingStatus, toggleActive }
}
