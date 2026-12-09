import React from 'react'
import Alert from '@mui/material/Alert'
import CaseFileFormDialog from 'src/views/apps/case-files/form/CaseFileFormDialog'
import { useDocumentCaseFileCreation } from './hooks/useDocumentCaseFileCreation'

interface DocumentCaseFileCreationDialogProps {
  creation: ReturnType<typeof useDocumentCaseFileCreation>
}

/** "Generar expediente" desde un PDF del listado: paciente precargado y prestación a elegir. */
const DocumentCaseFileCreationDialog = ({ creation }: DocumentCaseFileCreationDialogProps) => {
  const doc = creation.document
  const nextStep = (doc?.pageCount ?? 0) > 1 ? 'asociar sus hojas a cada tipo de documento' : 'cargar el resto de la documentación'

  return (
    <CaseFileFormDialog
      open={creation.open}
      title='Generar expediente'
      submitLabel='Generar expediente'
      initialPatient={creation.initialPatient}
      detectedPatient={doc?.detectedPatient ?? null}
      findExisting={creation.findExisting}
      onClose={creation.close}
      onCreated={id => void creation.onCreated(id)}
      intro={
        doc && (
          <Alert severity='info' sx={{ mb: 4 }}>
            «{doc.title || doc.originalName}» quedará asociado al paciente y después vas a poder {nextStep}. Si el paciente ya tiene un
            expediente en curso de esa prestación, se usa ese.
          </Alert>
        )
      }
    />
  )
}

export default DocumentCaseFileCreationDialog
