import React from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { Patient } from 'src/types/apps/patientTypes'
import {
  calculateAge,
  formatAffiliateCondition,
  formatDocument,
  formatPatientFullName,
  formatSex
} from '../patientFormatters'

interface PatientSummaryCardProps {
  patient: Patient
  canEdit: boolean
  togglingStatus: boolean
  onEdit: () => void
  onToggleActive: () => void
}

/** Cabecera de la ficha: identidad, cobertura, estado y acciones. */
const PatientSummaryCard = ({ patient, canEdit, togglingStatus, onEdit, onToggleActive }: PatientSummaryCardProps) => {
  const age = calculateAge(patient.birthDate)
  const facts = [
    formatDocument(patient),
    age === null ? null : `${age} años`,
    patient.sex ? formatSex(patient.sex) : null,
    patient.clinicalRecordNumber ? `HC ${patient.clinicalRecordNumber}` : null
  ].filter(Boolean)

  return (
    <Card>
      <CardContent sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
            <Typography variant='h5' sx={{ fontWeight: 700 }}>
              {formatPatientFullName(patient)}
            </Typography>
            <Chip
              size='small'
              variant='outlined'
              color={patient.isActive ? 'success' : 'secondary'}
              label={patient.isActive ? 'Activo' : 'Inactivo'}
            />
          </Box>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {facts.join(' · ')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
            <Icon icon='tabler:shield-check' fontSize={18} />
            <Typography variant='body2' sx={{ fontWeight: 600 }}>
              {patient.healthInsurer || 'Sin cobertura'}
              {patient.affiliateNumber ? ` · Afiliado N° ${patient.affiliateNumber}` : ''}
              {patient.affiliateCondition ? ` · ${formatAffiliateCondition(patient.affiliateCondition)}` : ''}
            </Typography>
          </Box>
        </Box>

        {canEdit && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant='outlined'
              color={patient.isActive ? 'warning' : 'success'}
              onClick={onToggleActive}
              disabled={togglingStatus}
              startIcon={
                togglingStatus ? (
                  <CircularProgress size={16} color='inherit' />
                ) : (
                  <Icon icon={patient.isActive ? 'tabler:user-off' : 'tabler:user-check'} />
                )
              }
            >
              {patient.isActive ? 'Desactivar' : 'Reactivar'}
            </Button>
            <Button variant='contained' onClick={onEdit} startIcon={<Icon icon='tabler:edit' />}>
              Editar
            </Button>
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default PatientSummaryCard
