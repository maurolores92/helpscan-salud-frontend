import React from 'react'
import Chip from '@mui/material/Chip'
import Icon from 'src/@core/components/icon'
import { CASE_FILE_STATUS_LABELS, CaseFileStatus } from 'src/types/apps/caseFileTypes'

interface CaseFileStatusChipProps {
  status: CaseFileStatus
}

const CaseFileStatusChip = ({ status }: CaseFileStatusChipProps) => {
  const isComplete = status === 'COMPLETE'

  return (
    <Chip
      size='small'
      variant='outlined'
      color={isComplete ? 'success' : 'warning'}
      icon={<Icon icon={isComplete ? 'tabler:circle-check' : 'tabler:progress'} fontSize={16} />}
      label={CASE_FILE_STATUS_LABELS[status]}
    />
  )
}

export default CaseFileStatusChip
