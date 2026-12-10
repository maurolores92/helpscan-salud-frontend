import { useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Divider from '@mui/material/Divider'
import Icon from 'src/@core/components/icon'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import SignatureDrawPad from 'src/components/signature/SignatureDrawPad'
import SignaturePreview from 'src/components/signature/SignaturePreview'
import { useMySignature } from 'src/hooks/useMySignature'

/** Tarjeta "Firma" de Mi perfil: la firma que se estampa al firmar documentos. */
const ProfileSignature = () => {
  const { signature, loading, saving, save, remove } = useMySignature()
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const handleSave = async (dataUrl: string) => {
    if (await save(dataUrl)) setEditing(false)
  }

  const handleDelete = async () => {
    await remove()
    setConfirmingDelete(false)
  }

  const headerActions = !editing && !loading && (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Button
        size='small'
        variant='outlined'
        startIcon={<Icon icon='tabler:pencil' fontSize='0.9rem' />}
        onClick={() => setEditing(true)}
      >
        {signature ? 'Cambiar firma' : 'Crear firma'}
      </Button>
      {signature && (
        <Button
          size='small'
          variant='outlined'
          color='error'
          startIcon={<Icon icon='tabler:trash' fontSize='0.9rem' />}
          onClick={() => setConfirmingDelete(true)}
        >
          Eliminar
        </Button>
      )}
    </Box>
  )

  return (
    <Card>
      <CardHeader
        title='Firma'
        subheader='Se estampa en los documentos que firmes desde HelpScan'
        avatar={<Icon fontSize='1.25rem' icon='tabler:signature' />}
        sx={{ '& .MuiCardHeader-avatar': { mr: 3 } }}
        action={headerActions}
      />
      <Divider />
      <CardContent>
        {editing ? (
          <SignatureDrawPad saving={saving} onSave={handleSave} onCancel={() => setEditing(false)} />
        ) : (
          <SignaturePreview signature={signature} loading={loading} />
        )}
      </CardContent>

      <ConfirmActionDialog
        open={confirmingDelete}
        title='Eliminar firma'
        content='Ya no vas a poder firmar documentos hasta que cargues una nueva. Los documentos ya firmados no cambian.'
        confirmText='Eliminar'
        color='error'
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Card>
  )
}

export default ProfileSignature
