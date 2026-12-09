import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { PatientOption } from 'src/components/patients/PatientAutocomplete'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { assignDocumentsPatient } from 'src/store/apps/documentTools'
import { DocumentItem } from 'src/types/apps/documentTypes'

/**
 * Diálogo "Asociar a paciente" del listado de Documentos:
 * sobre la selección (acción masiva) o sobre un PDF puntual (acción de la fila).
 */
export const useAssignPatient = (selectedIds: number[], onAssigned: (patient: PatientOption | null) => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState<DocumentItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const documentIds = target ? [target.id] : selectedIds

  const submit = async (patient: PatientOption | null) => {
    setSubmitting(true)
    try {
      const result = await dispatch(assignDocumentsPatient({ documentIds, patientId: patient?.id ?? null })).unwrap()
      toast.success(
        patient
          ? `${result.updated} documento(s) asociados a ${patient.lastName}, ${patient.firstName}`
          : `Se quitó el paciente de ${result.updated} documento(s)`
      )
      setOpen(false)
      onAssigned(patient)
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo asociar el paciente'))
    } finally {
      setSubmitting(false)
    }
  }

  return {
    open,
    submitting,
    documentCount: documentIds.length,
    initialPatient: target ? (target.patient ?? target.suggestedPatient ?? null) : null,
    detectedPatient: target?.detectedPatient ?? null,
    openDialog: () => {
      setTarget(null)
      setOpen(true)
    },
    openForDocument: (doc: DocumentItem) => {
      setTarget(doc)
      setOpen(true)
    },
    close: () => setOpen(false),
    submit
  }
}
