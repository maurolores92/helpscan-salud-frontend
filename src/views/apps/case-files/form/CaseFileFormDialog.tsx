import React, { ReactNode, useState } from 'react'
import { Controller } from 'react-hook-form'
import Alert from '@mui/material/Alert'
import Grid from '@mui/material/Grid'
import FormDialogShell from 'src/components/common/FormDialogShell'
import FormFieldGrid, { FormFieldConfig } from 'src/components/common/FormFieldGrid'
import { CaseFileFormOptions, useCaseFileForm } from '../hooks/useCaseFileForm'
import { CaseFileFormValues } from './caseFileFormSchema'
import { PatientOption } from 'src/components/patients/PatientAutocomplete'
import PatientPickerWithCreate from 'src/components/patients/PatientPickerWithCreate'
import { DetectedPatientData } from 'src/types/apps/documentTypes'

interface CaseFileFormDialogProps {
  open: boolean
  onClose: () => void
  onCreated: (id: number) => void
  title?: string
  submitLabel?: string
  intro?: ReactNode
  /** Paciente precargado (por ejemplo, el del documento desde el que se genera el expediente). */
  initialPatient?: PatientOption | null
  detectedPatient?: DetectedPatientData | null
  findExisting?: CaseFileFormOptions['findExisting']
}

/** Alta de expediente: paciente (existente o nuevo) + tipo de prestación y datos de la autorización. */
const CaseFileFormDialog = (props: CaseFileFormDialogProps) => {
  const { open, onClose, onCreated, initialPatient = null } = props
  const { form, submit, benefitTypeOptions } = useCaseFileForm(open, onCreated, {
    initialPatientId: initialPatient?.id ?? null,
    findExisting: props.findExisting
  })
  const [patient, setPatient] = useState<PatientOption | null>(initialPatient)

  // Al abrir, el selector arranca con el paciente precargado (ajuste durante el render).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setPatient(initialPatient)
  }
  const {
    control,
    formState: { errors, isSubmitting }
  } = form

  const fields: FormFieldConfig<CaseFileFormValues>[] = [
    {
      name: 'benefitTypeId',
      label: 'Tipo de prestación',
      required: true,
      md: 12,
      options: benefitTypeOptions,
      emptyOptionLabel: 'Elegí una prestación'
    },
    { name: 'serviceDateFrom', label: 'Fecha de inicio', type: 'date' },
    { name: 'serviceDateTo', label: 'Fecha de fin / alta', type: 'date' },
    { name: 'authorizationNumber', label: 'N° de autorización', md: 12 },
    { name: 'notes', label: 'Observaciones', md: 12, multiline: true }
  ]

  return (
    <FormDialogShell
      open={open}
      title={props.title ?? 'Nuevo expediente'}
      formId='case-file-form'
      submitLabel={props.submitLabel ?? 'Crear expediente'}
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={submit}
    >
      {props.intro}
      {!benefitTypeOptions.length && (
        <Alert severity='info' sx={{ mb: 4 }}>
          No hay tipos de prestación activos. Configuralos en Expedientes → Tipos de Prestación.
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid size={12}>
          <Controller
            name='patientId'
            control={control}
            render={({ field }) => (
              <PatientPickerWithCreate
                open={open}
                value={field.value && patient?.id === Number(field.value) ? patient : null}
                detectedPatient={props.detectedPatient}
                error={errors.patientId?.message}
                onChange={selected => {
                  setPatient(selected)
                  field.onChange(selected?.id ?? '')
                }}
              />
            )}
          />
        </Grid>
        <FormFieldGrid<CaseFileFormValues> fields={fields} control={control} errors={errors} />
      </Grid>
    </FormDialogShell>
  )
}

export default CaseFileFormDialog
