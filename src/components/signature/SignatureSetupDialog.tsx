import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Typography from '@mui/material/Typography'
import SignatureDrawPad from './SignatureDrawPad'

interface SignatureSetupDialogProps {
  open: boolean
  saving: boolean
  onSave: (dataUrl: string) => void
  onClose: () => void
}

/** Pide dibujar la firma la primera vez que el usuario va a firmar (queda guardada en su perfil). */
const SignatureSetupDialog = ({ open, saving, onSave, onClose }: SignatureSetupDialogProps) => (
  <Dialog open={open} onClose={saving ? undefined : onClose} maxWidth='sm' fullWidth>
    <DialogTitle>Creá tu firma</DialogTitle>
    <DialogContent>
      <Typography variant='body2' sx={{ color: 'text.secondary', mb: 4 }}>
        Todavía no tenés una firma cargada. Dibujala una vez: queda guardada en "Mi perfil" y se usa en todos los
        documentos que firmes.
      </Typography>
      <SignatureDrawPad saving={saving} height={200} saveLabel='Guardar y continuar' onSave={onSave} onCancel={onClose} />
    </DialogContent>
  </Dialog>
)

export default SignatureSetupDialog
