import React from 'react'
import { Controller } from 'react-hook-form'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid'
import Switch from '@mui/material/Switch'
import FormDialogShell from 'src/components/common/FormDialogShell'
import FormFieldGrid, { FormFieldConfig } from 'src/components/common/FormFieldGrid'
import { ClinicalDocumentType } from 'src/types/apps/benefitCatalogTypes'
import { DocumentTypeFormValues } from './documentTypeFormSchema'
import { useDocumentTypeForm } from './hooks/useDocumentTypeForm'

const FIELDS: FormFieldConfig<DocumentTypeFormValues>[] = [
  { name: 'name', label: 'Nombre', required: true, md: 12, placeholder: 'Ej: Epicrisis / resumen de alta' },
  {
    name: 'description',
    label: 'Descripción',
    md: 12,
    multiline: true,
    helperText: 'Qué contiene este documento. Se usará para que la IA reconozca las hojas escaneadas.'
  }
]

interface DocumentTypeFormDialogProps {
  open: boolean
  editing: ClinicalDocumentType | null
  onClose: () => void
  onSaved: () => void
}

const DocumentTypeFormDialog = ({ open, editing, onClose, onSaved }: DocumentTypeFormDialogProps) => {
  const { form, submit } = useDocumentTypeForm(open, editing, onSaved)
  const {
    control,
    formState: { errors, isSubmitting }
  } = form

  return (
    <FormDialogShell
      open={open}
      title={editing ? 'Editar tipo de documento' : 'Nuevo tipo de documento'}
      formId='document-type-form'
      submitLabel={editing ? 'Guardar cambios' : 'Crear tipo de documento'}
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={submit}
    >
      <Grid container spacing={3}>
        <FormFieldGrid<DocumentTypeFormValues> fields={FIELDS} control={control} errors={errors} />
        <Grid size={12}>
          <Controller
            name='isActive'
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                label='Activo (disponible para nuevos tipos de prestación)'
              />
            )}
          />
        </Grid>
      </Grid>
    </FormDialogShell>
  )
}

export default DocumentTypeFormDialog
