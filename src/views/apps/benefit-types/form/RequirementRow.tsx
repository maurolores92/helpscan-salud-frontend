import React from 'react'
import { Control, Controller, FieldErrors } from 'react-hook-form'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { FormFieldOption } from 'src/components/common/FormFieldGrid'
import { BenefitTypeFormValues } from './benefitTypeFormSchema'

interface RequirementRowProps {
  index: number
  total: number
  control: Control<BenefitTypeFormValues>
  errors: FieldErrors<BenefitTypeFormValues>
  options: FormFieldOption[]
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
}

/** Fila del checklist: posición, tipo de documento, obligatorio / admite varios y reordenamiento. */
const RequirementRow = ({ index, total, control, errors, options, onMove, onRemove }: RequirementRowProps) => {
  const error = errors.requirements?.[index]?.documentTypeId?.message

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, py: 2, borderBottom: 1, borderColor: 'divider', flexWrap: { xs: 'wrap', md: 'nowrap' } }}>
      <Typography variant='h6' sx={{ minWidth: 28, pt: 1, color: 'text.secondary' }}>
        {index + 1}
      </Typography>

      <Controller
        name={`requirements.${index}.documentTypeId`}
        control={control}
        render={({ field }) => (
          <TextField
            select
            size='small'
            label='Tipo de documento'
            value={field.value ? String(field.value) : ''}
            onChange={e => field.onChange(Number(e.target.value))}
            error={Boolean(error)}
            helperText={error}
            sx={{ flex: 1, minWidth: 240 }}
          >
            {options.map(option => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <Controller
        name={`requirements.${index}.isRequired`}
        control={control}
        render={({ field }) => (
          <FormControlLabel
            label='Obligatorio'
            control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
          />
        )}
      />
      <Controller
        name={`requirements.${index}.allowMultiple`}
        control={control}
        render={({ field }) => (
          <FormControlLabel
            label='Admite varios'
            control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
          />
        )}
      />

      <Box sx={{ display: 'flex', pt: 0.5 }}>
        <Tooltip title='Subir'>
          <span>
            <IconButton size='small' aria-label='Subir' disabled={index === 0} onClick={() => onMove(index, index - 1)}>
              <Icon icon='tabler:arrow-up' fontSize={18} />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title='Bajar'>
          <span>
            <IconButton size='small' aria-label='Bajar' disabled={index === total - 1} onClick={() => onMove(index, index + 1)}>
              <Icon icon='tabler:arrow-down' fontSize={18} />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title='Quitar'>
          <IconButton size='small' color='error' aria-label='Quitar' onClick={() => onRemove(index)}>
            <Icon icon='tabler:trash' fontSize={18} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  )
}

export default RequirementRow
