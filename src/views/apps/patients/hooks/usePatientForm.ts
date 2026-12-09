import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { createPatient, fetchPatientById, updatePatient } from 'src/store/apps/patients'
import { Patient } from 'src/types/apps/patientTypes'
import {
  buildPatientFormDefaults,
  buildPatientPayload,
  patientFormSchema,
  PatientFormValues
} from '../form/patientFormSchema'

const errorMessage = (err: unknown, fallback: string) => (err as { message?: string })?.message || fallback

/**
 * Formulario de alta / edición de paciente.
 * En edición carga la ficha completa (el listado no trae datos clínicos).
 */
export const usePatientForm = (
  open: boolean,
  patientId: number | null,
  onSaved: (patient: Patient) => void,
  initialValues?: Partial<Patient> | null
) => {
  const dispatch = useDispatch<AppDispatch>()
  const [loadedPatientId, setLoadedPatientId] = useState<number | null>(null)
  const isEdit = Boolean(patientId)

  const form = useForm<PatientFormValues>({
    resolver: yupResolver(patientFormSchema),
    defaultValues: buildPatientFormDefaults()
  })
  const { reset } = form

  useEffect(() => {
    if (!open) return
    if (!patientId) {
      reset(buildPatientFormDefaults(initialValues))

      return
    }

    let cancelled = false
    dispatch(fetchPatientById(patientId))
      .unwrap()
      .then(patient => !cancelled && reset(buildPatientFormDefaults(patient)))
      .catch(err => toast.error(errorMessage(err, 'No se pudo cargar el paciente')))
      .finally(() => !cancelled && setLoadedPatientId(patientId))

    return () => {
      cancelled = true
    }
  }, [open, patientId, initialValues, dispatch, reset])

  const loadingPatient = open && patientId !== null && loadedPatientId !== patientId

  const submit = form.handleSubmit(async values => {
    const payload = buildPatientPayload(values)
    try {
      const saved = patientId
        ? await dispatch(updatePatient({ id: patientId, data: payload })).unwrap()
        : await dispatch(createPatient(payload)).unwrap()
      toast.success(isEdit ? 'Paciente actualizado correctamente' : 'Paciente creado correctamente')
      onSaved(saved)
    } catch (err) {
      toast.error(errorMessage(err, 'No se pudo guardar el paciente'))
    }
  })

  return { form, isEdit, loadingPatient, submit }
}
