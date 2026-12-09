import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import FormFieldGrid from 'src/components/common/FormFieldGrid'
import { Patient } from 'src/types/apps/patientTypes'
import { usePatientForm } from '../hooks/usePatientForm'
import { PATIENT_FORM_SECTIONS } from './patientFormSections'
import { PatientFormValues } from './patientFormSchema'

interface PatientFormDialogProps {
  open: boolean

  /** `null` para crear un paciente nuevo. */
  patientId: number | null
  onClose: () => void
  onSaved: (patient: Patient) => void
  /** Datos para precargar el alta (por ejemplo, los leídos de un documento). */
  initialValues?: Partial<Patient> | null
}

/** Alta y edición de paciente en un diálogo con secciones. */
const PatientFormDialog = ({ open, patientId, onClose, onSaved, initialValues }: PatientFormDialogProps) => {
  const { form, isEdit, loadingPatient, submit } = usePatientForm(open, patientId, onSaved, initialValues)
  const {
    control,
    formState: { errors, isSubmitting }
  } = form

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='lg' scroll='paper'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {isEdit ? 'Editar Paciente' : 'Crear Paciente'}
        <IconButton aria-label='Cerrar' onClick={onClose} size='small'>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loadingPatient ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Box component='form' id='patient-form' onSubmit={submit} noValidate>
            {PATIENT_FORM_SECTIONS.map((section, index) => (
              <Box key={section.key} sx={{ mb: index < PATIENT_FORM_SECTIONS.length - 1 ? 5 : 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                  <Icon icon={section.icon} fontSize={20} />
                  <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
                    {section.title}
                  </Typography>
                </Box>
                <Grid container spacing={3}>
                  <FormFieldGrid<PatientFormValues> fields={section.fields} control={control} errors={errors} />
                </Grid>
                {index < PATIENT_FORM_SECTIONS.length - 1 && <Divider sx={{ mt: 5 }} />}
              </Box>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 6, py: 4 }}>
        <Button variant='outlined' color='secondary' onClick={onClose} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button
          type='submit'
          form='patient-form'
          variant='contained'
          disabled={isSubmitting || loadingPatient}
          startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:device-floppy' />}
        >
          {isSubmitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear Paciente'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PatientFormDialog
