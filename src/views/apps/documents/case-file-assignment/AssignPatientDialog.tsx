import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { PatientOption } from 'src/components/patients/PatientAutocomplete'
import PatientPickerWithCreate from 'src/components/patients/PatientPickerWithCreate'
import { DetectedPatientData } from 'src/types/apps/documentTypes'

interface AssignPatientDialogProps {
  open: boolean
  documentCount: number
  submitting: boolean
  onClose: () => void
  onSubmit: (patient: PatientOption | null) => void
  /** Paciente con el que arranca el diálogo (el actual o el sugerido del documento). */
  initialPatient?: PatientOption | null
  /** Datos leídos del documento para precargar el alta de un paciente nuevo. */
  detectedPatient?: DetectedPatientData | null
}

/** Asocia uno o varios documentos a un paciente (existente o nuevo), o les quita el paciente. */
const AssignPatientDialog = (props: AssignPatientDialogProps) => {
  const { open, documentCount, submitting, onClose, onSubmit, initialPatient = null, detectedPatient = null } = props
  const [patient, setPatient] = useState<PatientOption | null>(null)

  // Cada vez que se abre, arranca sin paciente elegido (ajuste durante el render).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setPatient(initialPatient)
  }

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth='xs'>
      <DialogTitle>Asociar a paciente</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <DialogContentText>
          {documentCount === 1 ? 'El documento' : `Los ${documentCount} documentos seleccionados`} quedarán asociados al paciente que
          elijas. Si todavía no existe, podés crearlo acá.
        </DialogContentText>
        <PatientPickerWithCreate open={open} value={patient} detectedPatient={detectedPatient} onChange={setPatient} />
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Button color='warning' disabled={submitting} onClick={() => onSubmit(null)}>
          Quitar paciente
        </Button>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button color='secondary' disabled={submitting} onClick={onClose}>
            Cancelar
          </Button>
          <Button
            variant='contained'
            disabled={!patient || submitting}
            onClick={() => onSubmit(patient)}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : null}
          >
            Asociar
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  )
}

export default AssignPatientDialog
