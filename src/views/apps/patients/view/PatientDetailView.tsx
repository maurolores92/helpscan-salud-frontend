import React, { useContext, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import PatientFormDialog from '../form/PatientFormDialog'
import { PATIENT_FORM_SECTIONS } from '../form/patientFormSections'
import { usePatientDetail } from '../hooks/usePatientDetail'
import PatientDetailSection from './PatientDetailSection'
import PatientSummaryCard from './PatientSummaryCard'

/** Ficha completa del paciente. Identificación se resume en la cabecera; el resto va por secciones. */
const DETAIL_SECTIONS = PATIENT_FORM_SECTIONS.filter(section => section.key !== 'identity')

const PatientDetailView = ({ patientId }: { patientId: number | null }) => {
  const ability = useContext(AbilityContext)
  const canEdit = ability.can('update', 'patients')
  const { patient, setPatient, loading, error, togglingStatus, toggleActive } = usePatientDetail(patientId)
  const [editOpen, setEditOpen] = useState(false)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !patient) {
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <Typography color='error' sx={{ mb: 3 }}>
          {error ?? 'Paciente no encontrado'}
        </Typography>
        <Button component={Link} href='/patients' variant='outlined' startIcon={<Icon icon='tabler:arrow-left' />}>
          Volver al listado
        </Button>
      </Box>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Button component={Link} href='/patients' size='small' startIcon={<Icon icon='tabler:arrow-left' />} sx={{ mb: 2 }}>
          Pacientes
        </Button>
        <PatientSummaryCard
          patient={patient}
          canEdit={canEdit}
          togglingStatus={togglingStatus}
          onEdit={() => setEditOpen(true)}
          onToggleActive={toggleActive}
        />
      </Grid>

      {DETAIL_SECTIONS.map(section => (
        <Grid key={section.key} size={{ xs: 12, lg: section.key === 'clinical' ? 12 : 6 }}>
          <PatientDetailSection section={section} patient={patient} />
        </Grid>
      ))}

      <PatientFormDialog
        open={editOpen}
        patientId={patient.id}
        onClose={() => setEditOpen(false)}
        onSaved={saved => {
          setPatient(saved)
          setEditOpen(false)
        }}
      />
    </Grid>
  )
}

export default PatientDetailView
