import React from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { Patient } from 'src/types/apps/patientTypes'
import { PatientFormSection } from '../form/patientFormSections'
import { formatBirthDate } from '../patientFormatters'

interface PatientDetailSectionProps {
  section: PatientFormSection
  patient: Patient
}

/** Resuelve el valor visible de un campo: etiqueta de la opción, fecha formateada o texto. */
const resolveDisplayValue = (section: PatientFormSection, name: string, patient: Patient): string => {
  const raw = patient[name as keyof Patient]
  if (raw === null || raw === undefined || raw === '') return '—'

  const field = section.fields.find(f => f.name === name)
  if (field?.type === 'date') return formatBirthDate(String(raw))
  if (field?.options) return field.options.find(opt => opt.value === raw)?.label ?? String(raw)

  return String(raw)
}

/** Tarjeta de solo lectura con los campos de una sección de la ficha del paciente. */
const PatientDetailSection = ({ section, patient }: PatientDetailSectionProps) => (
  <Card>
    <CardHeader
      title={section.title}
      avatar={<Icon icon={section.icon} fontSize={22} />}
      slotProps={{ title: { variant: 'h6' } }}
    />
    <CardContent>
      <Grid container spacing={4}>
        {section.fields.map(field => (
          <Grid key={field.name} size={{ xs: 12, sm: field.multiline ? 12 : 6, md: field.multiline ? 12 : 4 }}>
            <Typography variant='caption' sx={{ color: 'text.secondary', fontWeight: 600 }}>
              {field.label}
            </Typography>
            <Typography variant='body2' sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
              {resolveDisplayValue(section, field.name, patient)}
            </Typography>
          </Grid>
        ))}
      </Grid>
    </CardContent>
  </Card>
)

export default PatientDetailSection
