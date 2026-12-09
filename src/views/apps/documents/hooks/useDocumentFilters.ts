import { useCallback, useEffect, useMemo, useState } from 'react'
import { DocumentListScope, FetchDocumentParams } from 'src/types/apps/documentTypes'

const SEARCH_DEBOUNCE_MS = 350

/** Estado de filtros + paginación del listado de documentos y sus parámetros de consulta derivados. */
export const useDocumentFilters = () => {
  // Por defecto se ve la bandeja: lo que todavía no está ubicado en un expediente.
  const [scope, setScope] = useState<DocumentListScope>('inbox')
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [documentType, setDocumentType] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [status, setStatus] = useState('')
  const [source, setSource] = useState('')
  const [userIdFilter, setUserIdFilter] = useState<number | ''>('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput)
      setPage(0)
    }, SEARCH_DEBOUNCE_MS)

    return () => clearTimeout(timer)
  }, [searchInput])

  /** Envuelve un setter de filtro para volver a la primera página al cambiarlo. */
  const withPageReset = useCallback(
    <T>(setter: (value: T) => void) =>
      (value: T) => {
        setter(value)
        setPage(0)
      },
    []
  )

  const queryParams = useMemo<FetchDocumentParams>(
    () => ({
      scope,
      page: page + 1,
      limit: pageSize,
      search: debouncedSearch,
      documentType,
      dateFrom,
      dateTo,
      status,
      source,
      userId: userIdFilter || undefined
    }),
    [scope, page, pageSize, debouncedSearch, documentType, dateFrom, dateTo, status, source, userIdFilter]
  )

  const resetFilters = useCallback(() => {
    setSearchInput('')
    setDebouncedSearch('')
    setDocumentType('')
    setDateFrom('')
    setDateTo('')
    setStatus('')
    setSource('')
    setUserIdFilter('')
    setPage(0)
  }, [])

  const hasActiveFilters = Boolean(searchInput || documentType || dateFrom || dateTo || status || source || userIdFilter)

  return {
    scope,
    setScope: withPageReset(setScope),
    searchInput,
    setSearchInput,
    documentType,
    setDocumentType: withPageReset(setDocumentType),
    dateFrom,
    setDateFrom: withPageReset(setDateFrom),
    dateTo,
    setDateTo: withPageReset(setDateTo),
    status,
    setStatus: withPageReset(setStatus),
    source,
    setSource: withPageReset(setSource),
    userIdFilter,
    setUserIdFilter: withPageReset(setUserIdFilter),
    page,
    setPage,
    pageSize,
    setPageSize,
    queryParams,
    resetFilters,
    hasActiveFilters
  }
}
