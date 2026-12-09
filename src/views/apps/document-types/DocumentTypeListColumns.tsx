import React from 'react'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import ActiveStatusChip from 'src/components/common/ActiveStatusChip'
import RowActionButtons from 'src/components/common/RowActionButtons'
import { ClinicalDocumentType } from 'src/types/apps/benefitCatalogTypes'

interface DocumentTypeRowActions {
  onEdit: (type: ClinicalDocumentType) => void
  onDelete: (type: ClinicalDocumentType) => void
  canManage: boolean
}

export const buildDocumentTypeColumns = ({ onEdit, onDelete, canManage }: DocumentTypeRowActions): GridColDef<ClinicalDocumentType>[] => [
  {
    field: 'name',
    headerName: 'Tipo de documento',
    minWidth: 240,
    flex: 0.35,
    renderCell: ({ row }) => (
      <Typography variant='body2' sx={{ fontWeight: 600 }}>
        {row.name}
      </Typography>
    )
  },
  {
    field: 'description',
    headerName: 'Descripción',
    minWidth: 300,
    flex: 0.5,
    sortable: false,
    renderCell: ({ row }) => (
      <Typography variant='body2' noWrap sx={{ color: 'text.secondary' }} title={row.description ?? ''}>
        {row.description || '—'}
      </Typography>
    )
  },
  {
    field: 'isActive',
    headerName: 'Estado',
    minWidth: 110,
    flex: 0.1,
    renderCell: ({ row }) => <ActiveStatusChip isActive={row.isActive} />
  },
  ...(canManage
    ? [
        {
          field: 'actions',
          headerName: 'Acciones',
          minWidth: 110,
          sortable: false,
          renderCell: ({ row }) => <RowActionButtons onEdit={() => onEdit(row)} onDelete={() => onDelete(row)} />
        } as GridColDef<ClinicalDocumentType>
      ]
    : [])
]
