import React from 'react'
import { Control, Controller, FieldErrors } from 'react-hook-form'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import { CompanyProfileFormValues, TAX_CONDITION_OPTIONS } from './companyProfileSchema'

interface ProfileFieldConfig {
  name: keyof CompanyProfileFormValues
  label: string
  placeholder?: string
  helperText?: string
  md: number
  required?: boolean
  type?: string
  options?: string[]
}

const PROFILE_FIELDS: ProfileFieldConfig[] = [
  { name: 'name', label: 'Nombre de la institución', placeholder: 'Ej: Clínica San Martín', md: 6, required: true },
  { name: 'legalName', label: 'Razón Social', placeholder: 'Ej: CLÍNICA SAN MARTÍN S.A.', md: 6 },
  { name: 'tradeName', label: 'Nombre de Fantasía / Alias', md: 4 },
  { name: 'taxId', label: 'CUIT / CUIL', placeholder: 'Ej: 30-71234567-9', md: 4 },
  { name: 'taxCondition', label: 'Condición frente al IVA', md: 4, options: TAX_CONDITION_OPTIONS },
  { name: 'phone', label: 'Teléfono', placeholder: 'Ej: +54 11 4000-0000', md: 4 },
  { name: 'email', label: 'Email de contacto', placeholder: 'contacto@institucion.com', md: 4, type: 'email' },
  { name: 'address', label: 'Domicilio', placeholder: 'Av. Corrientes 1234, CABA', md: 4 }
]

interface CompanyProfileFormFieldsProps {
  control: Control<CompanyProfileFormValues>
  errors: FieldErrors<CompanyProfileFormValues>
  disabled: boolean
}

/** Campos del formulario "Datos de la Empresa", generados desde una configuración declarativa. */
const CompanyProfileFormFields = ({ control, errors, disabled }: CompanyProfileFormFieldsProps) => (
  <>
    {PROFILE_FIELDS.map(cfg => (
      <Grid key={cfg.name} size={{ xs: 12, md: cfg.md }}>
        <Controller
          name={cfg.name}
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              select={Boolean(cfg.options)}
              required={cfg.required}
              type={cfg.type}
              disabled={disabled}
              label={cfg.label}
              placeholder={cfg.placeholder}
              error={Boolean(errors[cfg.name])}
              helperText={errors[cfg.name]?.message || cfg.helperText}
            >
              {cfg.options && <MenuItem value=''>Sin especificar</MenuItem>}
              {cfg.options?.map(opt => (
                <MenuItem key={opt} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Grid>
    ))}
  </>
)

export default CompanyProfileFormFields
