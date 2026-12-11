import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { AttendedPatientsSummary } from 'src/types/apps/auditTypes'
import AttendedPatientsDialog from './AttendedPatientsDialog'

interface AttendedPatientsCardProps {
  summary: AttendedPatientsSummary | null
  loading: boolean
  period: { from: string; to: string }
  onFilterByPatient: (patientId: number, label: string) => void
}

const formatDay = (day: string) => day.split('-').reverse().join('/')

const formatPeriod = ({ from, to }: { from: string; to: string }) =>
  from === to ? `el ${formatDay(from)}` : `del ${formatDay(from)} al ${formatDay(to)}`

const Metric = ({ value, label }: { value: number; label: string }) => (
  <Box>
    <Typography variant='h4' sx={{ fontWeight: 700, color: 'primary.main' }}>
      {value}
    </Typography>
    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
      {label}
    </Typography>
  </Box>
)

/** Pacientes atendidos en el período filtrado: total, altas nuevas y desglose por usuario. */
const AttendedPatientsCard = ({ summary, loading, period, onFilterByPatient }: AttendedPatientsCardProps) => {
  const [detailOpen, setDetailOpen] = useState(false)

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 4 }}>
          <Box>
            <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Icon icon='tabler:stethoscope' />
              Pacientes atendidos {formatPeriod(period)}
            </Typography>
            <Typography variant='caption' sx={{ color: 'text.secondary' }}>
              Pacientes con al menos una acción registrada por un usuario: alta o cambios en la ficha, documentos, expedientes o firmas.
            </Typography>
          </Box>
          <Button
            variant='outlined'
            startIcon={<Icon icon='tabler:list-details' />}
            disabled={!summary?.totalPatients}
            onClick={() => setDetailOpen(true)}
          >
            Ver pacientes
          </Button>
        </Box>

        {loading && !summary ? (
          <CircularProgress size={28} />
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>
            <Metric value={summary?.totalPatients ?? 0} label='Pacientes atendidos' />
            <Metric value={summary?.newPatients ?? 0} label='Pacientes nuevos' />
            <Box sx={{ flex: 1, minWidth: 240 }}>
              <Typography variant='body2' sx={{ fontWeight: 600, mb: 2 }}>
                Por usuario
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                {summary?.byUser.length ? (
                  summary.byUser.map(row => (
                    <Chip key={row.userId} variant='outlined' label={`${row.userName}: ${row.patients} pac. · ${row.actions} acciones`} />
                  ))
                ) : (
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    Sin actividad en el período.
                  </Typography>
                )}
              </Box>
            </Box>
          </Box>
        )}
      </CardContent>

      <AttendedPatientsDialog
        open={detailOpen}
        summary={summary}
        onClose={() => setDetailOpen(false)}
        onFilterByPatient={(patientId, label) => {
          setDetailOpen(false)
          onFilterByPatient(patientId, label)
        }}
      />
    </Card>
  )
}

export default AttendedPatientsCard
