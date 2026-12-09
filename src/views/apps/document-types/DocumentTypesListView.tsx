import React, { useContext, useMemo } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import ConfirmDialog from 'src/@core/components/dialogs/ConfirmDialog'
import Icon from 'src/@core/components/icon'
import TableSearchInput from 'src/components/common/TableSearchInput'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import CatalogSeedButton from '../benefit-types/components/CatalogSeedButton'
import DocumentTypeFormDialog from './DocumentTypeFormDialog'
import { buildDocumentTypeColumns } from './DocumentTypeListColumns'
import { useDocumentTypesList } from './hooks/useDocumentTypesList'

const DocumentTypesListView = () => {
  const ability = useContext(AbilityContext)
  const canManage = ability.can('create', 'benefit_types')
  const list = useDocumentTypesList()
  const { openEdit, setToDelete } = list

  const columns = useMemo(
    () => buildDocumentTypeColumns({ onEdit: openEdit, onDelete: setToDelete, canManage }),
    [openEdit, setToDelete, canManage]
  )

  return (
    <>
      <Card>
        <CardHeader
          title='Tipos de documento'
          subheader='Documentos que pueden exigirse en un expediente (epicrisis, protocolo quirúrgico, autorización...)'
        />
        <Box sx={{ py: 4, px: 6, gap: 3, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <TableSearchInput value={list.search} onChange={list.setSearch} placeholder='Buscar tipo de documento...' sx={{ minWidth: 280 }} />
          {canManage && (
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <CatalogSeedButton />
              <Button variant='contained' onClick={list.openCreate} startIcon={<Icon icon='tabler:plus' />}>
                Nuevo tipo de documento
              </Button>
            </Box>
          )}
        </Box>
        <DataGrid
          autoHeight
          rows={list.rows}
          columns={columns}
          loading={list.loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          disableRowSelectionOnClick
          localeText={{ noRowsLabel: 'Todavía no hay tipos de documento. Cargá el catálogo sugerido o creá uno nuevo.' }}
        />
      </Card>

      <DocumentTypeFormDialog open={list.formOpen} editing={list.editing} onClose={list.closeForm} onSaved={list.handleSaved} />

      <ConfirmDialog
        open={Boolean(list.toDelete)}
        title='¿Eliminar tipo de documento?'
        content={`Se eliminará "${list.toDelete?.name ?? ''}". Si está en uso por un tipo de prestación no podrá eliminarse: desactivalo en su lugar.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        onConfirm={list.handleDeleteConfirm}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

export default DocumentTypesListView
