import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem, DocumentPatientRef } from 'src/types/apps/documentTypes'
import { resolvePatientMatchBadge } from './patientMatchPresentation'

interface DocumentPatientCellProps {
  row: DocumentItem
}

interface PatientNameProps {
  patient: DocumentPatientRef
  muted?: boolean
  /** Contenido extra en la segunda línea, junto al documento (por ejemplo, el chip de la sugerencia). */
  badge?: React.ReactNode
}

const PatientName = ({ patient, muted, badge }: PatientNameProps) => (
  <Box sx={{ overflow: 'hidden', minWidth: 0 }}>
    <Typography variant='body2' noWrap sx={{ fontWeight: 600, lineHeight: 1.3, color: muted ? 'text.secondary' : 'text.primary' }}>
      {patient.lastName}, {patient.firstName}
    </Typography>
    {(patient.documentNumber || badge) && (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, mt: 0.25 }}>
        {patient.documentNumber && (
          <Typography variant='caption' noWrap sx={{ color: 'text.secondary', lineHeight: 1.3 }}>
            {patient.documentType} {patient.documentNumber}
          </Typography>
        )}
        {badge}
      </Box>
    )}
  </Box>
)

/**
 * Paciente asociado; si no tiene, el sugerido por la IA (se confirma con la acción "Asociar a paciente")
 * o un aviso.
 */
const DocumentPatientCell = ({ row }: DocumentPatientCellProps) => {
  if (row.patient) return <PatientName patient={row.patient} />
  if (!row.suggestedPatient) return <Chip size='small' variant='outlined' color='warning' label='Sin paciente' />

  const badge = resolvePatientMatchBadge(row.patientMatch)

  return (
    <PatientName
      patient={row.suggestedPatient}
      muted
      badge={
        <Chip
          size='small'
          variant='outlined'
          color={badge.color}
          icon={<Icon icon={badge.icon} fontSize={12} />}
          label={badge.label}
          sx={{ height: 18, fontSize: '0.65rem', flexShrink: 0 }}
        />
      }
    />
  )
}

export default DocumentPatientCell
