import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { CaseFileListItem } from 'src/types/apps/caseFileTypes'
import { formatCaseFilePatient, formatCaseFilePatientId, formatServicePeriod } from '../caseFileFormatters'
import CaseFileStatusChip from '../components/CaseFileStatusChip'
import ChecklistProgressBar from '../components/ChecklistProgressBar'

interface CaseFileRowActions {
  onDelete: (caseFile: CaseFileListItem) => void
  canDelete: boolean
}

const TwoLineCell = ({ primary, secondary, href }: { primary: string; secondary: string; href?: string }) => (
  <Box sx={{ overflow: 'hidden' }}>
    <Typography
      variant='body2'
      noWrap
      sx={{ fontWeight: 600, color: href ? 'primary.main' : 'text.primary', textDecoration: 'none' }}
      {...(href ? { component: Link, href } : {})}
    >
      {primary}
    </Typography>
    <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
      {secondary}
    </Typography>
  </Box>
)

export const buildCaseFileColumns = ({ onDelete, canDelete }: CaseFileRowActions): GridColDef<CaseFileListItem>[] => [
  {
    field: 'id',
    headerName: 'N°',
    minWidth: 70,
    flex: 0.05,
    renderCell: ({ row }) => <Typography variant='body2'>#{row.id}</Typography>
  },
  {
    field: 'patient',
    headerName: 'Paciente',
    minWidth: 220,
    flex: 0.25,
    sortable: false,
    renderCell: ({ row }) => (
      <TwoLineCell
        primary={formatCaseFilePatient(row.patient)}
        secondary={formatCaseFilePatientId(row.patient)}
        href={`/case-files/${row.id}`}
      />
    )
  },
  {
    field: 'benefitType',
    headerName: 'Prestación',
    minWidth: 220,
    flex: 0.25,
    sortable: false,
    renderCell: ({ row }) => (
      <TwoLineCell
        primary={row.benefitType?.name ?? '—'}
        secondary={formatServicePeriod(row.serviceDateFrom, row.serviceDateTo)}
      />
    )
  },
  {
    field: 'progress',
    headerName: 'Documentación',
    minWidth: 200,
    flex: 0.2,
    sortable: false,
    renderCell: ({ row }) => <ChecklistProgressBar progress={row.progress} dense />
  },
  {
    field: 'status',
    headerName: 'Estado',
    minWidth: 130,
    flex: 0.1,
    renderCell: ({ row }) => <CaseFileStatusChip status={row.status} />
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    minWidth: 110,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex' }}>
        <Tooltip title='Abrir expediente'>
          <IconButton size='small' aria-label='Abrir expediente' component={Link} href={`/case-files/${row.id}`}>
            <Icon icon='tabler:folder-open' fontSize={20} />
          </IconButton>
        </Tooltip>
        {canDelete && (
          <Tooltip title='Eliminar'>
            <IconButton size='small' color='error' aria-label='Eliminar' onClick={() => onDelete(row)}>
              <Icon icon='tabler:trash' fontSize={20} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    )
  }
]
