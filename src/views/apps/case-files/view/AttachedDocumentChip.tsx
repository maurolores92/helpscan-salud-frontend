import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import SignedDocumentChip from 'src/components/signature/SignedDocumentChip'
import { CaseFileAttachment } from 'src/types/apps/caseFileTypes'
import { formatPageRanges } from 'src/views/apps/document-tools/split/splitGroupOperations'

interface AttachedDocumentChipProps {
  attachment: CaseFileAttachment
  canRemove: boolean
  onView: (documentId: number) => void
  onRemove: (attachment: CaseFileAttachment) => void
}

const pagesLabel = (count: number | null | undefined) => (count ? `${count} ${count === 1 ? 'hoja' : 'hojas'}` : 'PDF')

/** Documento adjunto (o hojas sin generar) en una sola línea: el nombre completo va en el tooltip. */
const AttachedDocumentChip = ({ attachment, canRemove, onView, onRemove }: AttachedDocumentChipProps) => {
  const doc = attachment.document
  const docName = doc?.title || doc?.originalName || 'Documento no disponible'
  const pages = attachment.pages ?? []
  const isPending = pages.length > 0
  const name = isPending ? attachment.title || `Hojas ${formatPageRanges(pages)} de ${docName}` : docName
  const isSigned = Boolean(doc?.signedAt)

  return (
    <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, maxWidth: '100%' }}>
      <Tooltip
        title={
          <Box>
            <Typography variant='caption' sx={{ display: 'block', fontWeight: 600, color: 'inherit' }}>
              {name}
            </Typography>
            <Typography variant='caption' sx={{ display: 'block', color: 'inherit' }}>
              {isPending
                ? `Hojas ${formatPageRanges(pages)} de ${docName} · Sin generar`
                : [doc?.originalName !== name ? doc?.originalName : '', pagesLabel(doc?.pageCount)]
                    .filter(Boolean)
                    .join(' · ')}
            </Typography>
          </Box>
        }
      >
        <Chip
          size='small'
          variant='outlined'
          color={isPending ? 'warning' : 'default'}
          icon={<Icon icon={isPending ? 'tabler:files' : 'tabler:file-type-pdf'} fontSize={16} />}
          label={pagesLabel(isPending ? pages.length : doc?.pageCount)}
          onClick={doc ? () => onView(doc.id) : undefined}
          onDelete={canRemove ? () => onRemove(attachment) : undefined}
          deleteIcon={<Icon icon='tabler:x' fontSize={14} />}
          aria-label={`Ver ${name}`}
          sx={{ height: 24, maxWidth: '100%' }}
        />
      </Tooltip>
      {isSigned && <SignedDocumentChip signatureInfo={doc?.signatureInfo} compact />}
    </Box>
  )
}

export default AttachedDocumentChip
