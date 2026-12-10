import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'

interface SignaturePreviewProps {
  signature: string | null
  loading?: boolean
  maxHeight?: number
}

/** Muestra la firma guardada sobre fondo blanco (como quedará en el papel), o el estado vacío. */
const SignaturePreview = ({ signature, loading = false, maxHeight = 220 }: SignaturePreviewProps) => {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress size={28} />
      </Box>
    )
  }

  if (!signature) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 8,
          gap: 2,
          color: 'text.secondary',
          border: '1px dashed',
          borderColor: 'divider',
          borderRadius: 1
        }}
      >
        <Icon fontSize='2.5rem' icon='tabler:signature-off' />
        <Typography variant='body2'>No hay firma registrada</Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        p: 3,
        bgcolor: 'common.white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 140
      }}
    >
      <Box component='img' src={signature} alt='Firma del usuario' sx={{ maxWidth: '100%', maxHeight, objectFit: 'contain' }} />
    </Box>
  )
}

export default SignaturePreview
