import React from 'react'
import Link from 'next/link'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import PatientAutocomplete from 'src/components/patients/PatientAutocomplete'
import { CASE_FILE_STATUS_LABELS } from 'src/types/apps/caseFileTypes'
import CaseFileChecklistSection from './CaseFileChecklistSection'
import { useCaseFileAssignment } from './hooks/useCaseFileAssignment'

interface CaseFileAssignmentDialogProps {
  open: boolean
  selectedCount: number
  panel: ReturnType<typeof useCaseFileAssignment>
  onClose: () => void
}

/** Acción del listado: asociar los documentos seleccionados al expediente de un paciente, por tipo de documento. */
const CaseFileAssignmentDialog = ({ open, selectedCount, panel, onClose }: CaseFileAssignmentDialogProps) => {
  const pending = panel.pendingPatientDocuments.length

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm'>
      <DialogTitle>Asociar a expediente</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: '8px !important' }}>
        <PatientAutocomplete
          open={open}
          value={panel.patient?.id ?? null}
          knownPatient={panel.patient}
          onChange={(_, patient) => panel.setPatient(patient)}
        />
        {panel.patient && pending > 0 && (
          <Alert
            severity='warning'
            action={
              <Button color='inherit' size='small' disabled={panel.busy} onClick={() => void panel.associatePendingToPatient()}>
                Asociar
              </Button>
            }
          >
            {pending} de {selectedCount} documentos todavía no están asociados a este paciente.
          </Alert>
        )}
        {panel.patient && (
          <TextField
            select
            size='small'
            label='Expediente'
            value={panel.caseFileId ?? ''}
            onChange={e => panel.setCaseFileId(Number(e.target.value) || null)}
            disabled={!panel.caseFiles.length}
            helperText={panel.caseFiles.length ? undefined : 'Este paciente no tiene expedientes'}
          >
            {panel.caseFiles.map(caseFile => (
              <MenuItem key={caseFile.id} value={caseFile.id}>
                #{caseFile.id} · {caseFile.benefitType.name} · {CASE_FILE_STATUS_LABELS[caseFile.status]}
              </MenuItem>
            ))}
          </TextField>
        )}
        {panel.loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        )}
        {panel.detail && !panel.loading && (
          <CaseFileChecklistSection
            detail={panel.detail}
            selectedCount={pending ? 0 : selectedCount}
            busy={panel.busy}
            onAssign={requirementId => void panel.assign(requirementId)}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Box>
          {panel.detail && (
            <Button component={Link} href={`/case-files/${panel.detail.id}`} endIcon={<Icon icon='tabler:external-link' />}>
              Abrir expediente
            </Button>
          )}
          {panel.patient && !panel.caseFiles.length && (
            <Button component={Link} href='/case-files' startIcon={<Icon icon='tabler:folder-plus' />}>
              Crear expediente
            </Button>
          )}
        </Box>
        <Button color='secondary' onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CaseFileAssignmentDialog
