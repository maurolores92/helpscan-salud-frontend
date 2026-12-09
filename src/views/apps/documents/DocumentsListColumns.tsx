import React from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import { GridColDef } from '@mui/x-data-grid'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/types/apps/documentTypes'
import DocumentReviewCell from 'src/components/documents/validation/DocumentReviewCell'
import DocumentSourceCell from './DocumentSourceCell'
import DocumentActionsCell, { DocumentActionHandlers } from './DocumentActionsCell'
import DocumentPatientCell from './case-file-assignment/DocumentPatientCell'
import { resolveDocumentTypeIcon } from './documentTypePresentation'
import DocumentTitleCell from './DocumentTitleCell'

const MAX_VISIBLE_TAGS = 3

const formatListDate = (row: DocumentItem) =>
  row.documentDate ||
  new Date(row.createdAt).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })

const renderSummaryCell = (row: DocumentItem) => {
  const tags = (row.tags || []).slice(0, MAX_VISIBLE_TAGS)

  return (
    <Box sx={{ overflow: 'hidden', width: '100%' }}>
      <Tooltip title={row.summary || ''}>
        <Typography variant='body2' noWrap sx={{ color: row.summary ? 'text.primary' : 'text.disabled' }}>
          {row.summary || '—'}
        </Typography>
      </Tooltip>
      {tags.length > 0 && (
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.3, overflow: 'hidden' }}>
          {tags.map(tag => (
            <Chip key={tag} label={tag} size='small' variant='outlined' sx={{ height: 18, fontSize: '0.65rem' }} />
          ))}
        </Box>
      )}
    </Box>
  )
}

export const buildDocumentsColumns = (handlers: DocumentActionHandlers): GridColDef[] => [
  {
    field: 'documentDate',
    headerName: 'Fecha',
    flex: 0.1,
    minWidth: 110,
    renderCell: ({ row }: { row: DocumentItem }) => (
      <Typography variant='body2' noWrap sx={{ color: 'text.primary' }}>
        {formatListDate(row)}
      </Typography>
    )
  },
  {
    field: 'title',
    headerName: 'Documento',
    flex: 0.22,
    minWidth: 200,
    renderCell: ({ row }: { row: DocumentItem }) => <DocumentTitleCell row={row} />
  },
  {
    field: 'patient',
    headerName: 'Paciente',
    flex: 0.16,
    minWidth: 200,
    sortable: false,
    renderCell: ({ row }: { row: DocumentItem }) => <DocumentPatientCell row={row} />
  },
  {
    field: 'summary',
    headerName: 'Resumen',
    flex: 0.3,
    minWidth: 240,
    sortable: false,
    renderCell: ({ row }: { row: DocumentItem }) => renderSummaryCell(row)
  },
  {
    field: 'originalName',
    headerName: 'PDF',
    width: 82,
    minWidth: 78,
    align: 'center',
    headerAlign: 'center',
    sortable: false,
    renderCell: ({ row }: { row: DocumentItem }) => (
      <Tooltip title={`Previsualizar: ${row.originalName}`}>
        <IconButton
          size='small'
          aria-label='Previsualizar PDF'
          onClick={() => handlers.onPreview(row)}
          sx={{
            width: 32,
            height: 32,
            borderRadius: 1.25,
            backgroundColor: 'error.main',
            color: 'common.white',
            '&:hover': { backgroundColor: 'error.dark', color: 'common.white' }
          }}
        >
          <Icon icon={resolveDocumentTypeIcon(row.documentType)} fontSize={19} />
        </IconButton>
      </Tooltip>
    )
  },
  {
    field: 'source',
    headerName: 'Origen',
    flex: 0.15,
    minWidth: 165,
    renderCell: ({ row }: { row: DocumentItem }) => <DocumentSourceCell row={row} />
  },
  {
    field: 'validated',
    headerName: 'Validado',
    width: 120,
    minWidth: 110,
    align: 'center',
    headerAlign: 'center',
    renderCell: ({ row }: { row: DocumentItem }) => <DocumentReviewCell doc={row} />
  },
  {
    field: 'actions',
    headerName: 'Acciones',
    flex: 0.16,
    minWidth: 215,
    sortable: false,
    renderCell: ({ row }: { row: DocumentItem }) => <DocumentActionsCell row={row} handlers={handlers} />
  }
]
