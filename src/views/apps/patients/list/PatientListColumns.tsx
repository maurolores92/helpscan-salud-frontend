import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import Link from 'next/link'
import ActiveStatusChip from 'src/components/common/ActiveStatusChip'
import Icon from 'src/@core/components/icon'
import { PatientListItem } from 'src/types/apps/patientTypes'
import { calculateAge, formatDocument, formatPatientFullName } from '../patientFormatters'

export interface PatientRowActions {
  onEdit: (patient: PatientListItem) => void
  onDelete: (patient: PatientListItem) => void
  canEdit: boolean
  canDelete: boolean
}

const secondaryText = (text: string) => (
  <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
    {text}
  </Typography>
)

export const buildPatientColumns = ({ onEdit, onDelete, canEdit, canDelete }: PatientRowActions): GridColDef<PatientListItem>[] => [
  {
    field: 'clinicalRecordNumber',
    headerName: 'N° HC',
    minWidth: 100,
    flex: 0.1,
    renderCell: ({ row }) => <Typography variant='body2'>{row.clinicalRecordNumber || '—'}</Typography>
  },
  {
    field: 'lastName',
    headerName: 'Paciente',
    minWidth: 220,
    flex: 0.25,
    renderCell: ({ row }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography
          component={Link}
          href={`/patients/${row.id}`}
          variant='body2'
          noWrap
          sx={{ fontWeight: 600, color: 'primary.main', textDecoration: 'none' }}
        >
          {formatPatientFullName(row)}
        </Typography>
        {secondaryText(formatDocument(row))}
      </Box>
    )
  },
  {
    field: 'birthDate',
    headerName: 'Edad',
    minWidth: 80,
    flex: 0.08,
    renderCell: ({ row }) => {
      const age = calculateAge(row.birthDate)

      return <Typography variant='body2'>{age === null ? '—' : `${age} años`}</Typography>
    }
  },
  {
    field: 'healthInsurer',
    headerName: 'Obra social',
    minWidth: 180,
    flex: 0.2,
    renderCell: ({ row }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
          {row.healthInsurer || 'Sin cobertura'}
        </Typography>
        {row.affiliateNumber && secondaryText(`Afiliado N° ${row.affiliateNumber}`)}
      </Box>
    )
  },
  {
    field: 'phone',
    headerName: 'Teléfono',
    minWidth: 140,
    flex: 0.14,
    sortable: false,
    renderCell: ({ row }) => <Typography variant='body2'>{row.phone || '—'}</Typography>
  },
  {
    field: 'isActive',
    headerName: 'Estado',
    minWidth: 100,
    flex: 0.1,
    renderCell: ({ row }) => <ActiveStatusChip isActive={row.isActive} />
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    minWidth: 140,
    sortable: false,
    renderCell: ({ row }) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Tooltip title='Ver detalle'>
          <IconButton size='small' color='primary' component={Link} href={`/patients/${row.id}`} aria-label='Ver detalle'>
            <Icon icon='tabler:eye' fontSize={19} />
          </IconButton>
        </Tooltip>
        {canEdit && (
          <Tooltip title='Editar'>
            <IconButton size='small' onClick={() => onEdit(row)} aria-label='Editar paciente'>
              <Icon icon='tabler:edit' fontSize={19} />
            </IconButton>
          </Tooltip>
        )}
        {canDelete && (
          <Tooltip title='Eliminar'>
            <IconButton size='small' color='error' onClick={() => onDelete(row)} aria-label='Eliminar paciente'>
              <Icon icon='tabler:trash' fontSize={19} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    )
  }
]
