import React, { useContext, useMemo } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import { DataGrid } from '@mui/x-data-grid'
import ConfirmDialog from 'src/@core/components/dialogs/ConfirmDialog'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import PatientFormDialog from '../form/PatientFormDialog'
import { usePatientsList } from '../hooks/usePatientsList'
import { formatPatientFullName } from '../patientFormatters'
import { buildPatientColumns } from './PatientListColumns'
import TableHeader from './TableHeader'

const PatientsListView = () => {
  const ability = useContext(AbilityContext)
  const canCreate = ability.can('create', 'patients')
  const canEdit = ability.can('update', 'patients')
  const canDelete = ability.can('delete', 'patients')
  const list = usePatientsList()
  const { openEdit, setPatientToDelete } = list

  const columns = useMemo(
    () => buildPatientColumns({ onEdit: openEdit, onDelete: setPatientToDelete, canEdit, canDelete }),
    [openEdit, setPatientToDelete, canEdit, canDelete]
  )

  return (
    <>
      <Card>
        <CardHeader title='Pacientes' subheader='Fichas de los pacientes de la institución' />
        <TableHeader
          search={list.search}
          onSearchChange={list.handleSearchChange}
          status={list.status}
          onStatusChange={list.handleStatusChange}
          canCreate={canCreate}
          onCreate={list.openCreate}
        />
        <DataGrid
          autoHeight
          rowHeight={58}
          rows={list.data}
          rowCount={list.total}
          columns={columns}
          loading={list.loading}
          paginationMode='server'
          paginationModel={list.paginationModel}
          onPaginationModelChange={list.setPaginationModel}
          pageSizeOptions={[10, 25, 50]}
          disableRowSelectionOnClick
          localeText={{ noRowsLabel: 'No hay pacientes para mostrar' }}
        />
      </Card>

      <PatientFormDialog
        open={list.formOpen}
        patientId={list.editingId}
        onClose={list.closeForm}
        onSaved={list.handleSaved}
      />

      <ConfirmDialog
        open={Boolean(list.patientToDelete)}
        title='¿Eliminar paciente?'
        content={`Se dará de baja la ficha de ${list.patientToDelete ? formatPatientFullName(list.patientToDelete) : ''}. El registro se conserva en el historial de auditoría.`}
        confirmText='Sí, eliminar'
        cancelText='Cancelar'
        color='error'
        onConfirm={list.handleDeleteConfirm}
        onCancel={() => setPatientToDelete(null)}
      />
    </>
  )
}

export default PatientsListView
