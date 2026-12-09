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
import CatalogSeedButton from '../components/CatalogSeedButton'
import BenefitTypeFormDialog from '../form/BenefitTypeFormDialog'
import { useBenefitTypesList } from '../hooks/useBenefitTypesList'
import { buildBenefitTypeColumns } from './BenefitTypeListColumns'

const BenefitTypesListView = () => {
  const ability = useContext(AbilityContext)
  const canManage = ability.can('create', 'benefit_types')
  const list = useBenefitTypesList()
  const { openEdit, setToDelete } = list

  const columns = useMemo(
    () => buildBenefitTypeColumns({ onEdit: openEdit, onDelete: setToDelete, canManage }),
    [openEdit, setToDelete, canManage]
  )

  return (
    <>
      <Card>
        <CardHeader
          title='Tipos de prestación'
          subheader='Cada tipo define el checklist ordenado de documentos que necesita un expediente'
        />
        <Box sx={{ py: 4, px: 6, gap: 3, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <TableSearchInput value={list.search} onChange={list.setSearch} placeholder='Buscar tipo de prestación...' sx={{ minWidth: 280 }} />
          {canManage && (
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <CatalogSeedButton />
              <Button variant='contained' onClick={list.openCreate} startIcon={<Icon icon='tabler:plus' />}>
                Nuevo tipo de prestación
              </Button>
            </Box>
          )}
        </Box>
        <DataGrid
          autoHeight
          rowHeight={58}
          rows={list.rows}
          columns={columns}
          loading={list.loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          disableRowSelectionOnClick
          localeText={{ noRowsLabel: 'Todavía no hay tipos de prestación. Cargá el catálogo sugerido o creá uno nuevo.' }}
        />
      </Card>

      <BenefitTypeFormDialog open={list.formOpen} editing={list.editing} onClose={list.closeForm} onSaved={list.handleSaved} />

      <ConfirmDialog
        open={Boolean(list.toDelete)}
        title='¿Eliminar tipo de prestación?'
        content={`Se eliminará "${list.toDelete?.name ?? ''}" con su checklist. Si ya tiene expedientes no podrá eliminarse: desactivalo en su lugar.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        onConfirm={list.handleDeleteConfirm}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

export default BenefitTypesListView
