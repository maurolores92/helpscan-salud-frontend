import { useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { PatientOption } from 'src/components/patients/PatientAutocomplete'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { attachCaseFileDocuments } from 'src/store/apps/caseFiles'
import { assignDocumentsPatient } from 'src/store/apps/documentTools'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { usePatientCaseFile } from './usePatientCaseFile'

/** Paciente en común de los seleccionados (asociado o, si no, sugerido por la IA). */
const resolveSharedPatient = (documents: DocumentItem[]): PatientOption | null => {
  const patients = documents.map(document => document.patient ?? document.suggestedPatient ?? null)
  const ids = new Set(patients.map(patient => patient?.id ?? null))

  return ids.size === 1 ? (patients[0] ?? null) : null
}

/**
 * Acción "Asociar a expediente" del listado de Documentos: paciente, expediente y asignación
 * de los documentos seleccionados a un tipo de documento (requisito) del expediente.
 */
export const useCaseFileAssignment = (selectedDocuments: DocumentItem[], reloadDocuments: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [patient, setPatient] = useState<PatientOption | null>(null)
  const [busy, setBusy] = useState(false)
  const caseFile = usePatientCaseFile(patient?.id ?? null)

  // Al cambiar la selección, el paciente pasa a ser el de esos documentos (ajuste durante el render).
  const sharedPatient = useMemo(() => resolveSharedPatient(selectedDocuments), [selectedDocuments])
  const [lastSharedId, setLastSharedId] = useState<number | null>(null)
  const sharedId = sharedPatient?.id ?? null
  if (sharedId !== lastSharedId) {
    setLastSharedId(sharedId)
    if (sharedPatient && sharedPatient.id !== patient?.id) setPatient(sharedPatient)
  }

  /** Seleccionados que todavía no están asociados al paciente elegido. */
  const pendingPatientDocuments = patient ? selectedDocuments.filter(document => document.patient?.id !== patient.id) : []

  const withBusy = async (action: () => Promise<void>, fallbackError: string) => {
    setBusy(true)
    try {
      await action()
    } catch (err) {
      toast.error(getRejectionMessage(err, fallbackError))
    } finally {
      setBusy(false)
    }
  }

  const associatePendingToPatient = () =>
    withBusy(async () => {
      if (!patient || !pendingPatientDocuments.length) return
      const documentIds = pendingPatientDocuments.map(document => document.id)
      await dispatch(assignDocumentsPatient({ documentIds, patientId: patient.id })).unwrap()
      toast.success(`${documentIds.length} documento(s) asociados a ${patient.lastName}, ${patient.firstName}`)
      reloadDocuments()
    }, 'No se pudo asociar el paciente')

  const assign = (requirementId: number) =>
    withBusy(async () => {
      const detail = caseFile.detail
      if (!detail || !selectedDocuments.length) return
      if (pendingPatientDocuments.length) {
        toast.error('Primero asociá los documentos seleccionados a este paciente.')

        return
      }
      const requirement = detail.checklist.find(item => item.requirementId === requirementId)
      const result = await dispatch(
        attachCaseFileDocuments({ caseFileId: detail.id, requirementId, documentIds: selectedDocuments.map(document => document.id) })
      ).unwrap()
      if (result.attached) {
        toast.success(`${result.attached} documento(s) confirmados como "${requirement?.documentTypeName ?? 'tipo de documento'}"`)
      }
      if (result.alreadyAttached) toast(`${result.alreadyAttached} ya estaban en ese tipo de documento`, { icon: 'ℹ️' })
      await caseFile.reloadDetail()
      reloadDocuments()
    }, 'No se pudieron asignar los documentos')

  return { patient, setPatient, busy, pendingPatientDocuments, associatePendingToPatient, assign, ...caseFile }
}
