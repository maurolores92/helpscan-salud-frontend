import React, { useContext, useMemo } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import { useRouter } from 'next/router'
import ConfirmDialog from 'src/@core/components/dialogs/ConfirmDialog'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { formatCaseFilePatient } from '../caseFileFormatters'
import CaseFileFormDialog from '../form/CaseFileFormDialog'
import { useCaseFilesList } from '../hooks/useCaseFilesList'
import { buildCaseFileColumns } from './CaseFileListColumns'
import CaseFilesTableHeader from './CaseFilesTableHeader'

const CaseFilesListView = () => {
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const canCreate = ability.can('create', 'case_files')
  const canDelete = ability.can('delete', 'case_files')
  const list = useCaseFilesList()
  const { setToDelete } = list

  const columns = useMemo(() => buildCaseFileColumns({ onDelete: setToDelete, canDelete }), [setToDelete, canDelete])

  return (
    <>
      <Card>
        <CardHeader
          title='Expedientes'
          subheader='Documentación de cada paciente por prestación, lista para enviar a la obra social'
        />
        <CaseFilesTableHeader
          search={list.search}
          onSearchChange={list.handleSearchChange}
          status={list.status}
          onStatusChange={list.handleStatusChange}
          benefitTypeId={list.benefitTypeId}
          onBenefitTypeChange={list.handleBenefitTypeChange}
          benefitTypes={list.benefitTypes}
          canCreate={canCreate}
          onCreate={list.openCreate}
        />
        <DataGrid
          autoHeight
          rowHeight={64}
          rows={list.data}
          rowCount={list.total}
          columns={columns}
          loading={list.loading}
          paginationMode='server'
          paginationModel={list.paginationModel}
          onPaginationModelChange={list.setPaginationModel}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          localeText={{ noRowsLabel: 'No hay expedientes para mostrar' }}
        />
      </Card>

      <CaseFileFormDialog
        open={list.formOpen}
        onClose={list.closeForm}
        onCreated={id => router.push(`/case-files/${id}`)}
      />

      <ConfirmDialog
        open={Boolean(list.toDelete)}
        title='¿Eliminar expediente?'
        content={`Se eliminará el expediente #${list.toDelete?.id ?? ''} de ${formatCaseFilePatient(list.toDelete?.patient)}. Los documentos adjuntos se conservan en Documentos.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        onConfirm={list.handleDeleteConfirm}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

export default CaseFilesListView
