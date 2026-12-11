import React from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import EntityHistoryButton from 'src/components/audit/EntityHistoryButton'
import { OUTPUT_MODE_OPTIONS } from 'src/types/apps/benefitCatalogTypes'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'
import { formatCaseFilePatient, formatCaseFilePatientId, formatServicePeriod } from '../caseFileFormatters'
import CaseFileStatusChip from '../components/CaseFileStatusChip'
import ChecklistProgressBar from '../components/ChecklistProgressBar'

const InfoItem = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box sx={{ mb: 3 }}>
    <Typography variant='caption' sx={{ color: 'text.secondary', display: 'block' }}>
      {label}
    </Typography>
    <Typography variant='body2' component='div' sx={{ fontWeight: 500 }}>
      {value}
    </Typography>
  </Box>
)

/** Ficha resumen del expediente: paciente, prestación, período y avance. */
const CaseFileSummaryCard = ({ caseFile }: { caseFile: CaseFileDetail }) => {
  const outputLabel = OUTPUT_MODE_OPTIONS.find(option => option.value === caseFile.benefitType.outputMode)?.label

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant='h5'>Expediente #{caseFile.id}</Typography>
          <CaseFileStatusChip status={caseFile.status} />
        </Box>
        <Box sx={{ mb: 3 }}>
          <EntityHistoryButton
            subject='case-files'
            entityId={caseFile.id}
            title={`Historial del expediente #${caseFile.id}`}
            subtitle={`${formatCaseFilePatient(caseFile.patient)} · creación, carga de datos, documentos y firmas`}
          />
        </Box>
        <ChecklistProgressBar progress={caseFile.progress} />
        <Divider sx={{ my: 4 }} />

        <InfoItem
          label='Paciente'
          value={
            <Typography component={Link} href={`/patients/${caseFile.patient.id}`} variant='body2' sx={{ fontWeight: 600, color: 'primary.main', textDecoration: 'none' }}>
              {formatCaseFilePatient(caseFile.patient)}
            </Typography>
          }
        />
        <InfoItem label='Documento' value={formatCaseFilePatientId(caseFile.patient)} />
        <InfoItem
          label='Cobertura'
          value={`${caseFile.patient.healthInsurer || 'Sin obra social'}${caseFile.patient.affiliateNumber ? ` · Afiliado ${caseFile.patient.affiliateNumber}` : ''}`}
        />
        <InfoItem label='Prestación' value={caseFile.benefitType.name} />
        <InfoItem label='Período' value={formatServicePeriod(caseFile.serviceDateFrom, caseFile.serviceDateTo)} />
        <InfoItem label='N° de autorización' value={caseFile.authorizationNumber || '—'} />
        <InfoItem label='Entrega' value={outputLabel ?? '—'} />
        {caseFile.notes && <InfoItem label='Observaciones' value={caseFile.notes} />}
      </CardContent>
    </Card>
  )
}

export default CaseFileSummaryCard
