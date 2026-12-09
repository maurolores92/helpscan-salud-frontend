import React from 'react'
import Box from '@mui/material/Box'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { ChecklistProgress } from 'src/types/apps/caseFileTypes'

interface ChecklistProgressBarProps {
  progress: ChecklistProgress
  dense?: boolean
}

/** Avance de documentos obligatorios de un expediente (x de y). */
const ChecklistProgressBar = ({ progress, dense = false }: ChecklistProgressBarProps) => (
  <Box sx={{ width: '100%' }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
      <Typography variant={dense ? 'caption' : 'body2'} sx={{ color: 'text.secondary' }}>
        {progress.requiredFulfilled} de {progress.requiredTotal} obligatorios
      </Typography>
      <Typography variant={dense ? 'caption' : 'body2'} sx={{ fontWeight: 600 }}>
        {progress.percent}%
      </Typography>
    </Box>
    <LinearProgress
      variant='determinate'
      value={progress.percent}
      color={progress.isComplete ? 'success' : 'primary'}
      aria-label={`Avance del expediente: ${progress.percent}%`}
      sx={{ height: dense ? 6 : 10, borderRadius: 5 }}
    />
  </Box>
)

export default ChecklistProgressBar
