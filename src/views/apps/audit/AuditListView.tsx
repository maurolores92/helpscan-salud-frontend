import React, { useContext, useMemo, useState } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import { DataGrid } from '@mui/x-data-grid'
import { useAuth } from 'src/hooks/useAuth'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import AttendedPatientsCard from './components/AttendedPatientsCard'
import AuditDetailModal from './components/AuditDetailModal'
import AuditFiltersBar from './components/AuditFiltersBar'
import { buildAuditColumns } from './components/AuditListColumns'
import { useAttendedPatients } from './hooks/useAttendedPatients'
import { useAuditActors } from './hooks/useAuditActors'
import { useAuditFilters } from './hooks/useAuditFilters'
import { useAuditList } from './hooks/useAuditList'
import {
  PLATFORM_ACTION_OPTIONS,
  PLATFORM_MODULE_OPTIONS,
  TENANT_ACTION_OPTIONS,
  TENANT_MODULE_OPTIONS
} from './utils/auditFilterOptions'

/** Auditoría: listado filtrable de movimientos y, para la compañía, pacientes atendidos en el período. */
const AuditListView = ({ companyId }: { companyId?: number }) => {
  const { user } = useAuth()
  const ability = useContext(AbilityContext)
  const isSuperAdmin = user?.role === 'superadmin' || String(user?.username || '').toLowerCase() === 'superadmin'
  const isTenant = !isSuperAdmin
  const canViewUsers = Boolean(isTenant && ability?.can('read', 'users'))

  const filterState = useAuditFilters()
  const { filters, ready, paginationModel, setPaginationModel, updatePatient } = filterState
  const list = useAuditList({ filters, paginationModel, companyId: isSuperAdmin ? companyId : undefined, enabled: ready })
  const { actors } = useAuditActors(isTenant)
  const attended = useAttendedPatients({
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    userId: filters.userId,
    enabled: isTenant && ready
  })

  const [selectedAudit, setSelectedAudit] = useState<any | null>(null)
  const columns = useMemo(() => buildAuditColumns(row => setSelectedAudit(row), canViewUsers), [canViewUsers])

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12 }}>
        <Card>
          <CardHeader
            title={isSuperAdmin ? 'Auditoría de Plataforma' : 'Auditoría de la Compañía'}
            subheader={
              isSuperAdmin
                ? 'Registro trazable de empresas, planes, permisos y eventos globales'
                : 'Quién hizo qué y cuándo: pacientes, expedientes, documentos, firmas y usuarios'
            }
          />
          <CardContent>
            <AuditFiltersBar
              state={filterState}
              moduleOptions={isSuperAdmin ? PLATFORM_MODULE_OPTIONS : TENANT_MODULE_OPTIONS}
              actionOptions={isSuperAdmin ? PLATFORM_ACTION_OPTIONS : TENANT_ACTION_OPTIONS}
              showTenantFilters={isTenant}
              actors={actors}
            />
          </CardContent>
        </Card>
      </Grid>

      {isTenant && (
        <Grid size={{ xs: 12 }}>
          <AttendedPatientsCard
            summary={attended.summary}
            loading={attended.loading}
            period={attended.period}
            onFilterByPatient={updatePatient}
          />
        </Grid>
      )}

      <Grid size={{ xs: 12 }}>
        <Card>
          <DataGrid
            pagination
            rows={list.rows}
            rowCount={list.total}
            columns={columns}
            loading={list.loading}
            checkboxSelection={false}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            paginationModel={paginationModel}
            onPaginationModelChange={setPaginationModel}
            paginationMode='server'
          />
        </Card>
      </Grid>

      <AuditDetailModal open={Boolean(selectedAudit)} onClose={() => setSelectedAudit(null)} audit={selectedAudit} />
    </Grid>
  )
}

export default AuditListView
