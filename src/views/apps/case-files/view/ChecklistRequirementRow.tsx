import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import PdfFilePickerIconButton from 'src/components/documents/PdfFilePickerIconButton'
import { CaseFileAttachment, CaseFileChecklistItem } from 'src/types/apps/caseFileTypes'
import type { SignTarget } from '../signableAttachments'
import AttachedDocumentChip from './AttachedDocumentChip'
import SignAttachmentButton from './SignAttachmentButton'
import { CHECKLIST_GRID_COLUMNS } from './checklistTableLayout'

interface ChecklistRequirementRowProps {
  item: CaseFileChecklistItem
  canEdit: boolean
  canSign: boolean
  busy: boolean
  onUpload: (requirementId: number, files: File[]) => void
  onLinkExisting: (item: CaseFileChecklistItem) => void
  onView: (documentId: number) => void
  onRemove: (attachment: CaseFileAttachment, item: CaseFileChecklistItem) => void
  onSign: (target: SignTarget) => void
}

const statusIcon = (item: CaseFileChecklistItem) => {
  if (item.isFulfilled) return { icon: 'tabler:circle-check-filled', color: 'success.main', label: 'Cargado' }
  if (item.isRequired) return { icon: 'tabler:circle-dashed', color: 'warning.main', label: 'Pendiente' }

  return { icon: 'tabler:circle-dashed', color: 'text.disabled', label: 'Opcional' }
}

/** Fila (una sola línea) de la documentación requerida: estado, tipo, requisito, documentos cargados y acciones. */
const ChecklistRequirementRow = ({ item, canEdit, canSign, busy, onUpload, onLinkExisting, onView, onRemove, onSign }: ChecklistRequirementRowProps) => {
  const status = statusIcon(item)
  const canAddMore = canEdit && (item.allowMultiple || !item.isFulfilled)

  return (
    <Box sx={{ borderTop: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: CHECKLIST_GRID_COLUMNS, alignItems: 'center', columnGap: 3, px: 4, py: 1.5 }}>
        <Box sx={{ display: 'flex', color: status.color }} aria-label={status.label} title={status.label}>
          <Icon icon={status.icon} fontSize={20} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant='body2' noWrap sx={{ fontWeight: 600 }} title={item.documentTypeName}>
            {item.position}. {item.documentTypeName}
          </Typography>
          {item.notes && (
            <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }} title={item.notes}>
              {item.notes}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1, flexWrap: 'wrap' }}>
          <Chip
            size='small'
            variant='outlined'
            color={item.isRequired ? 'primary' : 'secondary'}
            label={item.isRequired ? 'Obligatorio' : 'Opcional'}
            sx={{ height: 20, fontSize: '0.7rem' }}
          />
          {item.allowMultiple && <Chip size='small' variant='outlined' label='Varios' sx={{ height: 20, fontSize: '0.7rem' }} />}
        </Box>
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexWrap: 'wrap',
            minWidth: 0,
            // En pantallas chicas los documentos pasan debajo del nombre del tipo.
            gridColumn: { xs: '2 / -1', md: 'auto' },
            order: { xs: 1, md: 0 },
            mt: { xs: 1, md: 0 }
          }}
        >
          {item.attachments.map(attachment => (
            <AttachedDocumentChip
              key={attachment.id}
              attachment={attachment}
              canRemove={canEdit && !attachment.document?.signedAt}
              onView={onView}
              onRemove={selected => onRemove(selected, item)}
            />
          ))}
          {!item.attachments.length && (
            <Typography variant='body2' sx={{ color: item.isRequired ? 'warning.main' : 'text.disabled' }}>
              {item.isRequired ? 'Pendiente' : '—'}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
          {canSign && item.attachments.length > 0 && <SignAttachmentButton item={item} onSign={onSign} />}
          {canAddMore && (
            <>
              <PdfFilePickerIconButton
                tooltip={item.allowMultiple ? 'Subir PDFs' : 'Subir PDF'}
                color='primary'
                multiple={item.allowMultiple}
                loading={busy}
                onFilesSelected={files => onUpload(item.requirementId, files)}
              />
              <Tooltip title='Vincular un documento existente'>
                <span>
                  <IconButton size='small' color='primary' aria-label='Vincular documento existente' disabled={busy} onClick={() => onLinkExisting(item)}>
                    <Icon icon='tabler:link' fontSize={19} />
                  </IconButton>
                </span>
              </Tooltip>
            </>
          )}
        </Box>
      </Box>

    </Box>
  )
}

export default ChecklistRequirementRow
