import React from 'react'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import PatientAutocomplete from 'src/components/patients/PatientAutocomplete'
import { AuditActor } from 'src/types/apps/auditTypes'
import { formatActorName } from '../hooks/useAuditActors'
import { AuditFiltersState } from '../hooks/useAuditFilters'
import { SelectOption } from '../utils/auditFilterOptions'
import { hasActiveAuditFilters } from '../utils/auditQueryParams'

interface AuditFiltersBarProps {
  state: AuditFiltersState
  moduleOptions: SelectOption[]
  actionOptions: SelectOption[]
  /** Filtros de paciente y usuario: solo para usuarios de la compañía. */
  showTenantFilters: boolean
  actors: AuditActor[]
}

const FIELD_SIZE = { lg: 3, sm: 6, xs: 12 }

const SelectField = ({ label, value, options, onChange }: { label: string; value: string; options: SelectOption[]; onChange: (value: string) => void }) => (
  <TextField select fullWidth size='small' label={label} value={value} onChange={event => onChange(event.target.value)}>
    {options.map(option => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </TextField>
)

/** Filtros de la auditoría: texto, módulo, acción, fechas, paciente y usuario. */
const AuditFiltersBar = ({ state, moduleOptions, actionOptions, showTenantFilters, actors }: AuditFiltersBarProps) => {
  const { filters, updateFilter, updatePatient, clearFilters } = state
  const knownPatient = filters.patientId
    ? { id: filters.patientId, lastName: filters.patientLabel ?? `Paciente #${filters.patientId}`, firstName: '' }
    : null

  return (
    <Grid container spacing={4} sx={{ alignItems: 'center' }}>
      <Grid size={FIELD_SIZE}>
        <TableSearchInput
          fullWidth
          label='Buscar'
          placeholder='Descripción, usuario, ID...'
          value={filters.search}
          onChange={value => updateFilter('search', value)}
        />
      </Grid>
      <Grid size={FIELD_SIZE}>
        <SelectField label='Módulo' value={filters.module} options={moduleOptions} onChange={value => updateFilter('module', value)} />
      </Grid>
      <Grid size={FIELD_SIZE}>
        <SelectField label='Acción' value={filters.action} options={actionOptions} onChange={value => updateFilter('action', value)} />
      </Grid>
      <Grid size={{ lg: 1.5, sm: 3, xs: 6 }}>
        <TextField
          fullWidth
          size='small'
          type='date'
          label='Desde'
          value={filters.dateFrom}
          onChange={event => updateFilter('dateFrom', event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: filters.dateTo || undefined } }}
        />
      </Grid>
      <Grid size={{ lg: 1.5, sm: 3, xs: 6 }}>
        <TextField
          fullWidth
          size='small'
          type='date'
          label='Hasta'
          value={filters.dateTo}
          onChange={event => updateFilter('dateTo', event.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: filters.dateFrom || undefined } }}
        />
      </Grid>

      {showTenantFilters && (
        <>
          <Grid size={{ lg: 4, sm: 6, xs: 12 }}>
            <PatientAutocomplete
              open
              required={false}
              label='Paciente'
              value={filters.patientId}
              knownPatient={knownPatient}
              onChange={(patientId, patient) =>
                updatePatient(patientId, patient ? `${patient.lastName}, ${patient.firstName}` : null)
              }
            />
          </Grid>
          <Grid size={{ lg: 3, sm: 6, xs: 12 }}>
            <SelectField
              label='Usuario que realizó la acción'
              value={filters.userId ? String(filters.userId) : ''}
              options={[
                { value: '', label: 'Todos los usuarios' },
                ...actors.map(actor => ({ value: String(actor.id), label: formatActorName(actor) }))
              ]}
              onChange={value => updateFilter('userId', value ? Number(value) : null)}
            />
          </Grid>
        </>
      )}

      {filters.caseFileId && (
        <Grid>
          <Chip label={`Expediente #${filters.caseFileId}`} onDelete={() => updateFilter('caseFileId', null)} />
        </Grid>
      )}
      {filters.documentId && (
        <Grid>
          <Chip label={`Documento #${filters.documentId}`} onDelete={() => updateFilter('documentId', null)} />
        </Grid>
      )}
      {hasActiveAuditFilters(filters) && (
        <Grid>
          <Button variant='tonal' color='secondary' size='small' startIcon={<Icon icon='tabler:filter-off' />} onClick={clearFilters}>
            Limpiar filtros
          </Button>
        </Grid>
      )}
    </Grid>
  )
}

export default AuditFiltersBar
