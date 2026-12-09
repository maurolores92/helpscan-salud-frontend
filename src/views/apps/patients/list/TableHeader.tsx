import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import { PatientStatusFilter } from '../hooks/usePatientsList'

interface TableHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  status: PatientStatusFilter
  onStatusChange: (value: PatientStatusFilter) => void
  canCreate: boolean
  onCreate: () => void
}

/** Encabezado del listado de pacientes: búsqueda, filtro de estado y alta. */
const TableHeader = ({ search, onSearchChange, status, onStatusChange, canCreate, onCreate }: TableHeaderProps) => (
  <Box
    sx={{
      py: 4,
      px: 6,
      gap: 3,
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}
  >
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
      <TableSearchInput
        value={search}
        onChange={onSearchChange}
        placeholder='Buscar por apellido, DNI, N° HC o afiliado...'
        sx={{ minWidth: 320 }}
      />
      <TextField
        select
        size='small'
        label='Estado'
        value={status}
        onChange={e => onStatusChange(e.target.value as PatientStatusFilter)}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value='active'>Activos</MenuItem>
        <MenuItem value='inactive'>Inactivos</MenuItem>
        <MenuItem value='all'>Todos</MenuItem>
      </TextField>
    </Box>

    {canCreate && (
      <Button variant='contained' onClick={onCreate} startIcon={<Icon icon='tabler:user-plus' />}>
        Crear Paciente
      </Button>
    )}
  </Box>
)

export default TableHeader
