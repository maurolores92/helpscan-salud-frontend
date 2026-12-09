import React, { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import { PatientListItem } from 'src/types/apps/patientTypes'
import { usePatientOptions } from 'src/hooks/usePatientOptions'

/** Datos mínimos de un paciente para mostrarlo como opción. */
export type PatientOption = Pick<PatientListItem, 'id' | 'lastName' | 'firstName'> & {
  documentType?: string | null
  documentNumber?: string | null
}

interface PatientAutocompleteProps {
  open: boolean
  value: number | null
  onChange: (patientId: number | null, patient: PatientOption | null) => void
  error?: string
  required?: boolean
  label?: string
  /** Paciente ya conocido (por ejemplo, el de los documentos seleccionados) para mostrarlo sin buscar. */
  knownPatient?: PatientOption | null
}

const patientLabel = (patient: PatientOption) =>
  `${patient.lastName}, ${patient.firstName}${patient.documentNumber ? ` · ${patient.documentType} ${patient.documentNumber}` : ''}`

/** Selector de paciente con búsqueda por apellido, nombre, DNI o N° de HC. */
const PatientAutocomplete = ({
  open,
  value,
  onChange,
  error,
  required = true,
  label = 'Paciente',
  knownPatient = null
}: PatientAutocompleteProps) => {
  const { setInput, options, loading } = usePatientOptions(open)
  const [selected, setSelected] = useState<PatientOption | null>(null)
  const current =
    (selected && selected.id === value ? selected : null) ?? (knownPatient && knownPatient.id === value ? knownPatient : null)

  return (
    <Autocomplete<PatientOption>
      options={options}
      value={current}
      loading={loading}
      filterOptions={items => items}
      getOptionLabel={patientLabel}
      isOptionEqualToValue={(option, item) => option.id === item.id}
      onInputChange={(_, text, reason) => reason === 'input' && setInput(text)}
      onChange={(_, patient) => {
        setSelected(patient)
        onChange(patient?.id ?? null, patient)
      }}
      noOptionsText='No se encontraron pacientes activos'
      loadingText='Buscando...'
      renderInput={params => (
        <TextField
          {...params}
          required={required}
          size='small'
          label={label}
          placeholder='Buscar por apellido, DNI o N° HC'
          error={Boolean(error)}
          helperText={error}
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              endAdornment: (
                <>
                  {loading && <CircularProgress color='inherit' size={18} />}
                  {params.slotProps.input.endAdornment}
                </>
              )
            }
          }}
        />
      )}
    />
  )
}

export default PatientAutocomplete
