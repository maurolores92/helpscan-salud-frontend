import React from 'react'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { DocumentItem } from 'src/types/apps/documentTypes'

interface DocumentsDataGridProps {
  rows: DocumentItem[]
  total: number
  columns: GridColDef[]
  loading: boolean
  page: number
  pageSize: number
  onPaginationChange: (page: number, pageSize: number) => void
  selectedRowIds: number[]
  onSelectionChange: (ids: number[]) => void
}

/** Tabla paginada en servidor del listado de documentos, con selección múltiple. */
const DocumentsDataGrid = ({
  rows,
  total,
  columns,
  loading,
  page,
  pageSize,
  onPaginationChange,
  selectedRowIds,
  onSelectionChange
}: DocumentsDataGridProps) => (
  <DataGrid
    rowHeight={54}
    columnHeaderHeight={44}
    rows={rows}
    rowCount={total}
    columns={columns}
    loading={loading}
    paginationMode='server'
    paginationModel={{ page, pageSize }}
    onPaginationModelChange={model => onPaginationChange(model.page, model.pageSize)}
    pageSizeOptions={[10, 25, 50]}
    checkboxSelection
    rowSelectionModel={{ type: 'include', ids: new Set(selectedRowIds) }}
    onRowSelectionModelChange={selection => {
      if (selection.type === 'exclude') {
        onSelectionChange(rows.map(doc => doc.id).filter(id => !selection.ids.has(id)))

        return
      }
      onSelectionChange(Array.from(selection.ids).map(Number))
    }}
    disableRowSelectionOnClick
    sx={{ '& .MuiDataGrid-cell': { py: 0.5 } }}
  />
)

export default DocumentsDataGrid
