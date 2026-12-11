import { useCallback, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { useTrackedLoad } from 'src/hooks/useTrackedLoad'
import { AuditHistoryEntry, AuditHistorySubject, PaginatedAuditResponse } from 'src/types/apps/auditTypes'

const PAGE_SIZE = 30

interface UseEntityHistoryParams {
  subject: AuditHistorySubject
  entityId: number | null
  /** Solo se consulta mientras el panel está abierto. */
  enabled: boolean
}

/** Historial paginado ("cargar más") de un paciente, expediente o documento. */
export const useEntityHistory = ({ subject, entityId, enabled }: UseEntityHistoryParams) => {
  const [entries, setEntries] = useState<AuditHistoryEntry[]>([])
  const [total, setTotal] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [action, setAction] = useState('')
  const [includeReads, setIncludeReads] = useState(false)

  const requestPage = useCallback(
    (offset: number) =>
      apiConnector.get<PaginatedAuditResponse<AuditHistoryEntry>>(`/audit/history/${subject}/${entityId}`, {
        limit: PAGE_SIZE,
        offset,
        includeReads,
        ...(action ? { action } : {})
      }),
    [subject, entityId, action, includeReads]
  )

  const loadFirstPage = useCallback(async () => {
    try {
      const response = await requestPage(0)
      setEntries(response.data)
      setTotal(response.total)
      setError(null)
    } catch {
      setEntries([])
      setError('No se pudo cargar el historial')
    }
  }, [requestPage])

  const { loading } = useTrackedLoad(loadFirstPage, enabled && entityId !== null)

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const response = await requestPage(entries.length)
      setEntries(previous => [...previous, ...response.data])
      setTotal(response.total)
    } catch {
      setError('No se pudo cargar el historial')
    } finally {
      setLoadingMore(false)
    }
  }

  return {
    entries,
    total,
    loading: loading || loadingMore,
    /** Cargando la primera página: lo mostrado todavía puede ser de otra entidad o filtro. */
    refreshing: loading,
    error,
    hasMore: entries.length < total,
    loadMore,
    action,
    setAction,
    includeReads,
    setIncludeReads
  }
}

export type EntityHistoryState = ReturnType<typeof useEntityHistory>
