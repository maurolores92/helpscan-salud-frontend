import React from 'react'
import { Controller } from 'react-hook-form'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Grid from '@mui/material/Grid'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import FormDialogShell from 'src/components/common/FormDialogShell'
import FormFieldGrid, { FormFieldConfig } from 'src/components/common/FormFieldGrid'
import { BenefitType, OUTPUT_MODE_OPTIONS } from 'src/types/apps/benefitCatalogTypes'
import { useBenefitTypeForm } from '../hooks/useBenefitTypeForm'
import { BenefitTypeFormValues } from './benefitTypeFormSchema'
import RequirementRow from './RequirementRow'

const FIELDS: FormFieldConfig<BenefitTypeFormValues>[] = [
  { name: 'name', label: 'Nombre', required: true, md: 6, placeholder: 'Ej: IOMA – Internación quirúrgica' },
  { name: 'healthInsurer', label: 'Obra social', md: 3 },
  { name: 'outputMode', label: 'Entrega', md: 3, options: OUTPUT_MODE_OPTIONS, emptyOptionLabel: 'Elegí una opción' },
  { name: 'description', label: 'Descripción', md: 12, multiline: true }
]

interface BenefitTypeFormDialogProps {
  open: boolean
  editing: BenefitType | null
  onClose: () => void
  onSaved: () => void
}

const BenefitTypeFormDialog = ({ open, editing, onClose, onSaved }: BenefitTypeFormDialogProps) => {
  const { form, submit, requirements, addRequirement, documentTypeOptions } = useBenefitTypeForm(open, editing, onSaved)
  const {
    control,
    formState: { errors, isSubmitting }
  } = form
  const listError = errors.requirements?.message ?? errors.requirements?.root?.message

  return (
    <FormDialogShell
      open={open}
      title={editing ? 'Editar tipo de prestación' : 'Nuevo tipo de prestación'}
      formId='benefit-type-form'
      submitLabel={editing ? 'Guardar cambios' : 'Crear tipo de prestación'}
      submitting={isSubmitting}
      maxWidth='md'
      onClose={onClose}
      onSubmit={submit}
    >
      <Grid container spacing={3}>
        <FormFieldGrid<BenefitTypeFormValues> fields={FIELDS} control={control} errors={errors} />
        <Grid size={12}>
          <Controller
            name='isActive'
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                label='Activo (disponible para nuevos expedientes)'
              />
            )}
          />
        </Grid>
      </Grid>

      <Box sx={{ mt: 5 }}>
        <Typography variant='subtitle1' sx={{ fontWeight: 600 }}>
          Documentos requeridos
        </Typography>
        <Typography variant='body2' sx={{ color: 'text.secondary', mb: 2 }}>
          El orden de la lista es el orden en que se arma el expediente para enviarlo a la obra social.
        </Typography>
        {listError && <Alert severity='error' sx={{ mb: 2 }}>{listError}</Alert>}
        {requirements.fields.map((item, index) => (
          <RequirementRow
            key={item.fieldKey}
            index={index}
            total={requirements.fields.length}
            control={control}
            errors={errors}
            options={documentTypeOptions}
            onMove={requirements.move}
            onRemove={requirements.remove}
          />
        ))}
        <Button sx={{ mt: 3 }} variant='outlined' onClick={addRequirement} startIcon={<Icon icon='tabler:plus' />}>
          Agregar documento
        </Button>
      </Box>
    </FormDialogShell>
  )
}

export default BenefitTypeFormDialog
