import React, { useMemo } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { AttendedPatientRow, AttendedPatientsSummary } from 'src/types/apps/auditTypes'
import { splitDateAndTime } from '../utils/auditFormatters'

interface AttendedPatientsDialogProps {
  open: boolean
  summary: AttendedPatientsSummary | null
  onClose: () => void
  onFilterByPatient: (patientId: number, label: string) => void
}

const patientName = (row: AttendedPatientRow) =>
  row.lastName ? `${row.lastName}, ${row.firstName ?? ''}` : `Paciente #${row.patientId}`

const formatDateTime = (value: string) => {
  const { date, time } = splitDateAndTime(value)

  return `${date} ${time}`
}

/** Detalle de los pacientes atendidos en el período: quién los atendió y cuándo. */
const AttendedPatientsDialog = ({ open, summary, onClose, onFilterByPatient }: AttendedPatientsDialogProps) => {
  const columns = useMemo<GridColDef<AttendedPatientRow>[]>(
    () => [
      {
        field: 'lastName',
        headerName: 'Paciente',
        flex: 1.2,
        minWidth: 200,
        renderCell: ({ row }) => (
          <Typography component={Link} href={`/patients/${row.patientId}`} variant='body2' sx={{ color: 'primary.main', fontWeight: 600, textDecoration: 'none' }}>
            {patientName(row)}
          </Typography>
        )
      },
      { field: 'documentNumber', headerName: 'Documento', minWidth: 120, valueGetter: value => value || '—' },
      { field: 'userNames', headerName: 'Atendido por', flex: 1, minWidth: 180, valueGetter: value => value || '—' },
      { field: 'actions', headerName: 'Acciones', type: 'number', minWidth: 90 },
      { field: 'lastActionAt', headerName: 'Última acción', minWidth: 160, valueGetter: value => formatDateTime(value) },
      {
        field: 'filter',
        headerName: '',
        sortable: false,
        width: 60,
        renderCell: ({ row }) => (
          <Tooltip title='Ver sus movimientos en la auditoría'>
            <IconButton size='small' aria-label='Filtrar auditoría por paciente' onClick={() => onFilterByPatient(row.patientId, patientName(row))}>
              <Icon icon='tabler:filter' fontSize={18} />
            </IconButton>
          </Tooltip>
        )
      }
    ],
    [onFilterByPatient]
  )

  return (
    <Dialog open={open} onClose={onClose} maxWidth='lg' fullWidth>
      <DialogTitle>Pacientes atendidos ({summary?.totalPatients ?? 0})</DialogTitle>
      <DialogContent>
        {summary?.patientsTruncated && (
          <Alert severity='info' sx={{ mb: 3 }}>
            Se muestran los primeros {summary.patients.length} pacientes. Acotá el rango de fechas para ver el resto.
          </Alert>
        )}
        <DataGrid
          autoHeight
          rows={summary?.patients ?? []}
          columns={columns}
          getRowId={row => row.patientId}
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  )
}

export default AttendedPatientsDialog
