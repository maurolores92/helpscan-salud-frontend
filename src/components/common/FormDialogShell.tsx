import React, { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog, { DialogProps } from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Icon from 'src/@core/components/icon'

interface FormDialogShellProps {
  open: boolean
  title: string

  /** `id` del `<form>`: el botón de guardar lo envía con `form={formId}`. */
  formId: string
  submitLabel: string
  submitting: boolean
  loading?: boolean
  maxWidth?: DialogProps['maxWidth']
  onClose: () => void
  onSubmit: (event?: React.BaseSyntheticEvent) => void
  children: ReactNode
}

/** Marco común de los diálogos de alta/edición: título, cierre, formulario y acciones Cancelar / Guardar. */
const FormDialogShell = ({
  open,
  title,
  formId,
  submitLabel,
  submitting,
  loading = false,
  maxWidth = 'sm',
  onClose,
  onSubmit,
  children
}: FormDialogShellProps) => (
  <Dialog open={open} onClose={submitting ? undefined : onClose} fullWidth maxWidth={maxWidth} scroll='paper'>
    <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {title}
      <IconButton aria-label='Cerrar' onClick={onClose} size='small' disabled={submitting}>
        <Icon icon='tabler:x' />
      </IconButton>
    </DialogTitle>

    <DialogContent dividers>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box component='form' id={formId} onSubmit={onSubmit} noValidate>
          {children}
        </Box>
      )}
    </DialogContent>

    <DialogActions sx={{ px: 6, py: 4 }}>
      <Button variant='outlined' color='secondary' onClick={onClose} disabled={submitting}>
        Cancelar
      </Button>
      <Button
        type='submit'
        form={formId}
        variant='contained'
        disabled={submitting || loading}
        startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:device-floppy' />}
      >
        {submitting ? 'Guardando...' : submitLabel}
      </Button>
    </DialogActions>
  </Dialog>
)

export default FormDialogShell
