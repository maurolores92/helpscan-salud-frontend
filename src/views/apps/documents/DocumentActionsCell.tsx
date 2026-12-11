import React from 'react'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/types/apps/documentTypes'

export interface DocumentActionHandlers {
  onPreview: (doc: DocumentItem) => void
  onValidate: (doc: DocumentItem) => void
  onDelete: (doc: DocumentItem) => void
  /** Ausente si el usuario no puede cargar documentos: oculta "Separar hojas". */
  onSplit?: (doc: DocumentItem) => void
  /** Asociar el PDF a un paciente (omitir si el usuario no puede cargar documentos). */
  onAssignPatient?: (doc: DocumentItem) => void
  /** Generar el expediente del paciente a partir del PDF (omitir sin permiso sobre expedientes). */
  onCreateCaseFile?: (doc: DocumentItem) => void
  /** Ver el historial del documento (omitir si el usuario no puede ver la auditoría). */
  onShowHistory?: (doc: DocumentItem) => void
}

interface DocumentActionsCellProps {
  row: DocumentItem
  handlers: DocumentActionHandlers
}

/** Acciones por fila: validar, ver PDF, asociar a paciente, generar expediente, separar hojas y eliminar. */
export const DocumentActionsCell = ({ row, handlers }: DocumentActionsCellProps) => {
  const isPendingApproval = row.status === 'PENDING_APPROVAL'
  const canSplit = Boolean(handlers.onSplit) && (row.pageCount ?? 0) > 1

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
      <Tooltip title={isPendingApproval ? 'Revisar y validar datos' : 'Editar / validar datos'}>
        <IconButton
          size='small'
          aria-label='Validar documento'
          color={isPendingApproval ? 'warning' : 'default'}
          onClick={() => handlers.onValidate(row)}
        >
          <Icon icon={isPendingApproval ? 'tabler:clipboard-check' : 'tabler:edit'} fontSize={19} />
        </IconButton>
      </Tooltip>
      {handlers.onAssignPatient && (
        <Tooltip title={row.patient ? 'Cambiar paciente' : 'Asociar a paciente'}>
          <IconButton size='small' aria-label='Asociar a paciente' onClick={() => handlers.onAssignPatient?.(row)}>
            <Icon icon='tabler:user-plus' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      {handlers.onCreateCaseFile && (
        <Tooltip title='Generar expediente'>
          <IconButton size='small' aria-label='Generar expediente' color='success' onClick={() => handlers.onCreateCaseFile?.(row)}>
            <Icon icon='tabler:folder-plus' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      {canSplit && (
        <Tooltip title='Separar hojas en documentos'>
          <IconButton size='small' aria-label='Separar hojas' color='info' onClick={() => handlers.onSplit?.(row)}>
            <Icon icon='tabler:cut' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      {handlers.onShowHistory && (
        <Tooltip title='Historial'>
          <IconButton size='small' aria-label='Ver historial' onClick={() => handlers.onShowHistory?.(row)}>
            <Icon icon='tabler:history' fontSize={19} />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title='Eliminar'>
        <IconButton size='small' aria-label='Eliminar documento' color='error' onClick={() => handlers.onDelete(row)}>
          <Icon icon='tabler:trash' fontSize={19} />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

export default DocumentActionsCell
