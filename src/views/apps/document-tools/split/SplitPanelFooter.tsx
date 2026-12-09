import React from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'

interface SplitPanelFooterProps {
  caseFileId: number | null
  canSave: boolean
  dirty: boolean
  saving: boolean
  untypedCount: number
  unassignedCount: number
  onOneGroupPerPage: () => void
  onSave: () => void
}

/** Pie del panel: hojas sueltas, avisos y botón para guardar la asociación (no genera documentos). */
const SplitPanelFooter = (props: SplitPanelFooterProps) => (
  <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    {props.unassignedCount > 0 && props.canSave && (
      <Button variant='text' size='small' onClick={props.onOneGroupPerPage} startIcon={<Icon icon='tabler:layout-grid' />}>
        Un grupo por cada hoja sin asignar ({props.unassignedCount})
      </Button>
    )}
    {props.untypedCount > 0 && (
      <Alert severity='info' sx={{ py: 0 }}>
        {props.untypedCount} {props.untypedCount === 1 ? 'grupo no tiene' : 'grupos no tienen'} un tipo del expediente: seleccioná sus
        hojas y tocá un tipo de documento.
      </Alert>
    )}
    {props.dirty && props.canSave && (
      <Alert severity='warning' sx={{ py: 0 }}>
        Tenés cambios sin guardar.
      </Alert>
    )}
    <Button
      fullWidth
      variant='contained'
      size='large'
      disabled={!props.canSave || !props.dirty || props.saving}
      onClick={props.onSave}
      startIcon={props.saving ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:device-floppy' />}
    >
      {props.saving ? 'Guardando...' : 'Guardar asociación'}
    </Button>
    {props.caseFileId && (
      <Button component={Link} href={`/case-files/${props.caseFileId}`} variant='text' size='small' startIcon={<Icon icon='tabler:folder' />}>
        Ver expediente
      </Button>
    )}
  </CardContent>
)

export default SplitPanelFooter
