import React from 'react'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import { useDocumentPicker } from '../hooks/useDocumentPicker'

interface LinkDocumentDialogProps {
  open: boolean
  patientId: number
  requirementName: string
  onClose: () => void
  onSelect: (documentId: number) => void
}

const formatDate = (value: string) => new Date(value).toLocaleDateString('es-AR')

/** Elegir un documento ya cargado (FTP, correo, WhatsApp...) para vincularlo a un requisito. */
const LinkDocumentDialog = ({ open, patientId, requirementName, onClose, onSelect }: LinkDocumentDialogProps) => {
  const { search, setSearch, documents, loading } = useDocumentPicker(open, patientId)

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='sm' scroll='paper'>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          Vincular documento existente
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {requirementName}
          </Typography>
        </Box>
        <IconButton aria-label='Cerrar' onClick={onClose} size='small'>
          <Icon icon='tabler:x' />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ minHeight: 360 }}>
        <TableSearchInput value={search} onChange={setSearch} placeholder='Buscar por nombre o contenido...' fullWidth sx={{ mb: 3 }} />
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : documents.length === 0 ? (
          <Typography variant='body2' sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
            No se encontraron documentos disponibles para este paciente.
          </Typography>
        ) : (
          <List dense disablePadding>
            {documents.map(doc => (
              <ListItemButton key={doc.id} onClick={() => onSelect(doc.id)} sx={{ borderRadius: 1 }}>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <Icon icon='tabler:file-type-pdf' fontSize={22} />
                </ListItemIcon>
                <ListItemText
                  primary={doc.title || doc.originalName}
                  secondary={[doc.originalName, doc.pageCount ? `${doc.pageCount} pág.` : '', formatDate(doc.createdAt)].filter(Boolean).join(' · ')}
                  slotProps={{ primary: { noWrap: true }, secondary: { noWrap: true } }}
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default LinkDocumentDialog
