import React from 'react'
import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'
import RequirementAssignItem from './RequirementAssignItem'

interface CaseFileChecklistSectionProps {
  detail: CaseFileDetail
  selectedCount: number
  busy: boolean
  onAssign: (requirementId: number) => void
}

/** Avance del expediente y sus tipos de documento como destino de la selección. */
const CaseFileChecklistSection = ({ detail, selectedCount, busy, onAssign }: CaseFileChecklistSectionProps) => {
  const required = detail.checklist.filter(item => item.isRequired)
  const fulfilled = required.filter(item => item.isFulfilled).length

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
          {fulfilled} de {required.length} obligatorios completos
        </Typography>
        <LinearProgress
          variant='determinate'
          color={fulfilled === required.length ? 'success' : 'primary'}
          value={required.length ? (fulfilled / required.length) * 100 : 100}
          sx={{ mt: 1, height: 6, borderRadius: 3 }}
        />
      </Box>
      {detail.checklist.map(item => (
        <RequirementAssignItem key={item.requirementId} item={item} selectedCount={selectedCount} busy={busy} onAssignSelected={onAssign} />
      ))}
    </Box>
  )
}

export default CaseFileChecklistSection
