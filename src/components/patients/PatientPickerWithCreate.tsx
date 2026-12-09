import React, { useContext, useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { DetectedPatientData } from 'src/types/apps/documentTypes'
import { Patient } from 'src/types/apps/patientTypes'
import PatientFormDialog from 'src/views/apps/patients/form/PatientFormDialog'
import PatientAutocomplete, { PatientOption } from './PatientAutocomplete'

interface PatientPickerWithCreateProps {
  open: boolean
  value: PatientOption | null
  onChange: (patient: PatientOption | null) => void
  error?: string
  /** Datos leídos del documento: precargan el alta del paciente nuevo. */
  detectedPatient?: DetectedPatientData | null
}

/** Solo los datos que figuran (sin nulos), con la forma del formulario de paciente. */
const toPatientDraft = (detected?: DetectedPatientData | null): Partial<Patient> | null => {
  if (!detected) return null
  const entries = Object.entries(detected).filter(([, value]) => value !== null && value !== '')

  return entries.length ? (Object.fromEntries(entries) as Partial<Patient>) : null
}

/** Selector de paciente con la opción de darlo de alta en el momento (si el usuario puede crear pacientes). */
const PatientPickerWithCreate = ({ open, value, onChange, error, detectedPatient }: PatientPickerWithCreateProps) => {
  const canCreate = useContext(AbilityContext)?.can('create', 'patients') ?? false
  const [formOpen, setFormOpen] = useState(false)
  const draft = useMemo(() => toPatientDraft(detectedPatient), [detectedPatient])

  const handleSaved = (patient: Patient) => {
    setFormOpen(false)
    onChange(patient)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <PatientAutocomplete
        open={open}
        value={value?.id ?? null}
        knownPatient={value}
        error={error}
        onChange={(_, patient) => onChange(patient)}
      />
      {canCreate && (
        <Button
          size='small'
          variant='text'
          sx={{ alignSelf: 'flex-start' }}
          onClick={() => setFormOpen(true)}
          startIcon={<Icon icon='tabler:user-plus' fontSize={18} />}
        >
          {draft ? 'Crear paciente con los datos del documento' : 'Nuevo paciente'}
        </Button>
      )}
      <PatientFormDialog open={formOpen} patientId={null} initialValues={draft} onClose={() => setFormOpen(false)} onSaved={handleSaved} />
    </Box>
  )
}

export default PatientPickerWithCreate
