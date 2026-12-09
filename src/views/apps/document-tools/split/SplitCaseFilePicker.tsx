import React from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'
import { CaseFileListItem } from 'src/types/apps/caseFileTypes'
import { useCaseFileOptions } from './hooks/useCaseFileOptions'

interface SplitCaseFilePickerProps {
  value: CaseFileListItem | null
  onChange: (value: CaseFileListItem | null) => void
}

const caseFileLabel = (caseFile: CaseFileListItem) =>
  `#${caseFile.id} · ${caseFile.patient.lastName}, ${caseFile.patient.firstName} · ${caseFile.benefitType.name}`

/** Expediente en curso al que se asocian las hojas del documento. */
const SplitCaseFilePicker = ({ value, onChange }: SplitCaseFilePickerProps) => {
  const { setInput, options, loading } = useCaseFileOptions(true)
  const withValue = value && !options.some(option => option.id === value.id) ? [value, ...options] : options

  return (
    <Autocomplete
      options={withValue}
      value={value}
      loading={loading}
      filterOptions={items => items}
      getOptionLabel={caseFileLabel}
      isOptionEqualToValue={(option, item) => option.id === item.id}
      onInputChange={(_, text, reason) => reason === 'input' && setInput(text)}
      onChange={(_, selected) => onChange(selected)}
      noOptionsText='No hay expedientes en curso que coincidan'
      renderInput={params => (
        <TextField {...params} size='small' label='Expediente' placeholder='Buscar por paciente o N° de autorización' />
      )}
    />
  )
}

export default SplitCaseFilePicker
