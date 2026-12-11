import { useCallback, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { useTrackedLoad } from 'src/hooks/useTrackedLoad'
import { AuditFilters, buildAuditQueryParams } from '../utils/auditQueryParams'

interface UseAuditListParams {
  filters: AuditFilters
  paginationModel: { page: number; pageSize: number }
  /** Solo el Super Admin puede acotar por compañía. */
  companyId?: number
  enabled: boolean
}

/** Listado paginado de `GET /audit` según los filtros de la página. */
export const useAuditList = ({ filters, paginationModel, companyId, enabled }: UseAuditListParams) => {
  const [rows, setRows] = useState<any[]>([])
  const [total, setTotal] = useState(0)

  const fetchAudits = useCallback(async () => {
    const response = await apiConnector.get<{ data: any[]; total: number }>('/audit', {
      ...buildAuditQueryParams(filters),
      ...(companyId ? { companyId } : {}),
      limit: paginationModel.pageSize,
      offset: paginationModel.page * paginationModel.pageSize
    })
    setRows(response?.data ?? [])
    setTotal(response?.total ?? 0)
  }, [filters, paginationModel, companyId])

  const { loading } = useTrackedLoad(fetchAudits, enabled)

  return { rows, total, loading }
}
