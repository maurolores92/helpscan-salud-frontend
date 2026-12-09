import { Control, Controller, FieldErrors, useFieldArray } from 'react-hook-form'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentReviewFormData } from './documentReviewFormSchema'

interface DocumentReviewFormProps {
  control: Control<DocumentReviewFormData>
  errors: FieldErrors<DocumentReviewFormData>
  disabled?: boolean
}

type SimpleField = Exclude<keyof DocumentReviewFormData, 'extractedData'>

interface FieldConfig {
  name: SimpleField
  label: string
  size: number
  type?: string
  multiline?: boolean
  helperText?: string
}

const FIELDS: FieldConfig[] = [
  { name: 'documentType', label: 'Tipo de documento', size: 6, helperText: 'Ej: historia_clinica, receta, informe_estudio' },
  { name: 'documentDate', label: 'Fecha del documento', size: 6, type: 'date' },
  { name: 'title', label: 'Título', size: 12 },
  { name: 'summary', label: 'Resumen', size: 12, multiline: true },
  { name: 'tags', label: 'Etiquetas', size: 12, helperText: 'Separadas por coma' }
]

/** Campos editables de la revisión humana de un documento procesado por la IA. */
const DocumentReviewForm = ({ control, errors, disabled }: DocumentReviewFormProps) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'extractedData' })

  return (
    <Box>
      <Grid container spacing={2.5}>
        {FIELDS.map(field => (
          <Grid key={field.name} size={{ xs: 12, sm: field.size }}>
            <Controller
              name={field.name}
              control={control}
              render={({ field: inputProps }) => (
                <TextField
                  {...inputProps}
                  fullWidth
                  size='small'
                  label={field.label}
                  type={field.type}
                  multiline={field.multiline}
                  minRows={field.multiline ? 3 : undefined}
                  disabled={disabled}
                  slotProps={field.type === 'date' ? { inputLabel: { shrink: true } } : undefined}
                  error={Boolean(errors[field.name])}
                  helperText={errors[field.name]?.message || field.helperText}
                />
              )}
            />
          </Grid>
        ))}
      </Grid>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 4, mb: 2 }}>
        <Typography variant='subtitle2' sx={{ fontWeight: 600 }}>
          Datos clave detectados
        </Typography>
        <Button
          size='small'
          startIcon={<Icon icon='tabler:plus' />}
          onClick={() => append({ key: '', value: '' })}
          disabled={disabled}
        >
          Agregar dato
        </Button>
      </Box>

      {fields.length === 0 && (
        <Typography variant='body2' color='text.secondary'>
          La IA no detectó datos clave en este documento.
        </Typography>
      )}

      {fields.map((row, index) => (
        <Box key={row.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start' }}>
          <Controller
            name={`extractedData.${index}.key`}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                size='small'
                label='Dato'
                sx={{ flex: 1 }}
                disabled={disabled}
                error={Boolean(errors.extractedData?.[index]?.key)}
                helperText={errors.extractedData?.[index]?.key?.message}
              />
            )}
          />
          <Controller
            name={`extractedData.${index}.value`}
            control={control}
            render={({ field }) => (
              <TextField {...field} size='small' label='Valor' sx={{ flex: 2 }} disabled={disabled} />
            )}
          />
          <IconButton aria-label='Quitar dato' onClick={() => remove(index)} disabled={disabled}>
            <Icon icon='tabler:trash' fontSize={18} />
          </IconButton>
        </Box>
      ))}

      <Box sx={{ mt: 3 }}>
        <Controller
          name='validationNotes'
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              multiline
              minRows={2}
              size='small'
              label='Notas de validación'
              disabled={disabled}
            />
          )}
        />
      </Box>
    </Box>
  )
}

export default DocumentReviewForm
