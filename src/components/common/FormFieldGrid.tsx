import React from 'react'
import { Control, Controller, FieldErrors, FieldValues, Path } from 'react-hook-form'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

export interface FormFieldOption {
  value: string
  label: string
}

export interface FormFieldConfig<T extends FieldValues> {
  name: Path<T>
  label: string
  placeholder?: string
  helperText?: string
  md?: number
  required?: boolean
  type?: 'text' | 'email' | 'date' | 'tel'
  options?: FormFieldOption[]
  emptyOptionLabel?: string
  multiline?: boolean
}

interface FormFieldGridProps<T extends FieldValues> {
  fields: FormFieldConfig<T>[]
  control: Control<T>
  errors: FieldErrors<T>
  disabled?: boolean
}

/**
 * Renderiza una grilla de campos MUI controlados por react-hook-form a partir de una configuración declarativa.
 * Soporta texto, fecha, selects (`options`) y áreas de texto (`multiline`).
 */
const FormFieldGrid = <T extends FieldValues>({ fields, control, errors, disabled }: FormFieldGridProps<T>) => (
  <>
    {fields.map(cfg => {
      const error = errors[cfg.name]?.message as string | undefined

      return (
        <Grid key={cfg.name} size={{ xs: 12, md: cfg.md ?? 6 }}>
          <Controller
            name={cfg.name}
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                value={field.value ?? ''}
                fullWidth
                size='small'
                select={Boolean(cfg.options)}
                required={cfg.required}
                type={cfg.type}
                multiline={cfg.multiline}
                minRows={cfg.multiline ? 2 : undefined}
                disabled={disabled}
                label={cfg.label}
                placeholder={cfg.placeholder}
                error={Boolean(error)}
                helperText={error || cfg.helperText}
                slotProps={cfg.type === 'date' ? { inputLabel: { shrink: true } } : undefined}
              >
                {cfg.options && <MenuItem value=''>{cfg.emptyOptionLabel ?? 'Sin especificar'}</MenuItem>}
                {cfg.options?.map(opt => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Grid>
      )
    })}
  </>
)

export default FormFieldGrid
