import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import { BenefitType } from 'src/types/apps/benefitCatalogTypes'
import { CASE_FILE_STATUS_LABELS, CaseFileStatus } from 'src/types/apps/caseFileTypes'

interface CaseFilesTableHeaderProps {
  search: string
  onSearchChange: (value: string) => void
  status: CaseFileStatus | ''
  onStatusChange: (value: CaseFileStatus | '') => void
  benefitTypeId: number | ''
  onBenefitTypeChange: (value: number | '') => void
  benefitTypes: BenefitType[]
  canCreate: boolean
  onCreate: () => void
}

/** Encabezado del listado de expedientes: búsqueda, filtros y alta. */
const CaseFilesTableHeader = (props: CaseFilesTableHeaderProps) => (
  <Box sx={{ py: 4, px: 6, gap: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3 }}>
      <TableSearchInput
        value={props.search}
        onChange={props.onSearchChange}
        placeholder='Buscar por paciente, DNI o N° de autorización...'
        sx={{ minWidth: 320 }}
      />
      <TextField
        select
        size='small'
        label='Estado'
        value={props.status}
        onChange={e => props.onStatusChange(e.target.value as CaseFileStatus | '')}
        sx={{ minWidth: 150 }}
      >
        <MenuItem value=''>Todos</MenuItem>
        {(Object.keys(CASE_FILE_STATUS_LABELS) as CaseFileStatus[]).map(key => (
          <MenuItem key={key} value={key}>
            {CASE_FILE_STATUS_LABELS[key]}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size='small'
        label='Prestación'
        value={props.benefitTypeId === '' ? '' : String(props.benefitTypeId)}
        onChange={e => props.onBenefitTypeChange(e.target.value ? Number(e.target.value) : '')}
        sx={{ minWidth: 220 }}
      >
        <MenuItem value=''>Todas</MenuItem>
        {props.benefitTypes.map(type => (
          <MenuItem key={type.id} value={String(type.id)}>
            {type.name}
          </MenuItem>
        ))}
      </TextField>
    </Box>

    {props.canCreate && (
      <Button variant='contained' onClick={props.onCreate} startIcon={<Icon icon='tabler:folder-plus' />}>
        Nuevo expediente
      </Button>
    )}
  </Box>
)

export default CaseFilesTableHeader
