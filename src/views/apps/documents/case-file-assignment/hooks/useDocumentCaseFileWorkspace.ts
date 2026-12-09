import { useMemo, useState } from 'react'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { useAssignPatient } from './useAssignPatient'
import { useCaseFileAssignment } from './useCaseFileAssignment'
import { useDocumentCaseFileCreation } from './useDocumentCaseFileCreation'
import { usePatientSuggestions } from './usePatientSuggestions'

interface WorkspaceParams {
  rows: DocumentItem[]
  selectedRowIds: number[]
  reload: () => void
}

/** Acciones de paciente y expediente del listado de Documentos sobre la selección actual. */
export const useDocumentCaseFileWorkspace = ({ rows, selectedRowIds, reload }: WorkspaceParams) => {
  const selectedDocuments = useMemo(() => rows.filter(row => selectedRowIds.includes(row.id)), [rows, selectedRowIds])
  const [caseFileDialogOpen, setCaseFileDialogOpen] = useState(false)
  const caseFile = useCaseFileAssignment(selectedDocuments, reload)
  const suggestions = usePatientSuggestions(reload)
  const suggestedSelectedIds = selectedDocuments.filter(doc => !doc.patient && doc.suggestedPatient).map(doc => doc.id)
  const caseFileCreation = useDocumentCaseFileCreation(reload)
  const assignPatient = useAssignPatient(selectedRowIds, patient => {
    reload()
    if (patient) caseFile.setPatient(patient)
  })

  return {
    caseFile,
    caseFileDialog: {
      open: caseFileDialogOpen,
      openDialog: () => setCaseFileDialogOpen(true),
      close: () => setCaseFileDialogOpen(false)
    },
    assignPatient,
    caseFileCreation,
    suggestions,
    suggestedSelectedIds
  }
}
