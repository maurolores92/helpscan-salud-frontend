import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

interface DocumentRejectPanelProps {
  disabled?: boolean
  onCancel: () => void
  onConfirm: (reason: string) => void
}

/** Panel para indicar el motivo de rechazo de un documento (queda registrado en auditoría). */
const DocumentRejectPanel = ({ disabled, onCancel, onConfirm }: DocumentRejectPanelProps) => {
  const [reason, setReason] = useState('')
  const trimmedReason = reason.trim()

  return (
    <Alert severity='error' sx={{ mb: 2.5 }}>
      <Typography variant='subtitle2' sx={{ fontWeight: 600, mb: 1 }}>
        Rechazar documento
      </Typography>
      <TextField
        fullWidth
        multiline
        rows={3}
        size='small'
        placeholder='Motivo del rechazo para auditoría...'
        value={reason}
        onChange={e => setReason(e.target.value)}
        sx={{ backgroundColor: 'background.paper', borderRadius: 1, mb: 2 }}
      />
      <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
        <Button size='small' variant='outlined' color='secondary' onClick={onCancel}>
          Cancelar
        </Button>
        <Button
          size='small'
          variant='contained'
          color='error'
          onClick={() => onConfirm(trimmedReason)}
          disabled={disabled || !trimmedReason}
        >
          Confirmar rechazo
        </Button>
      </Box>
    </Alert>
  )
}

export default DocumentRejectPanel
