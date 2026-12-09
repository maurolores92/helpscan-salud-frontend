import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from 'src/store'
import { fetchDocumentFacets, fetchDocuments, fetchDocumentUploaders } from 'src/store/apps/documents'
import { useDocumentFilters } from './useDocumentFilters'
import { useOpenDocumentModals } from './useOpenDocumentModals'
import { useDocumentsRealtime } from './useDocumentsRealtime'
import { useDocumentDeletion } from './useDocumentDeletion'
import { useDocumentActions } from './useDocumentActions'

/** Orquesta el listado de documentos: datos, filtros, modales abiertos, refresco en vivo y acciones. */
export const useDocumentsManager = () => {
  const dispatch = useDispatch<AppDispatch>()
  const documentsState = useSelector((state: RootState) => state.documents)
  const [showUpload, setShowUpload] = useState(false)

  const filters = useDocumentFilters()
  const modals = useOpenDocumentModals(documentsState.data)
  const { queryParams } = filters

  useEffect(() => {
    dispatch(fetchDocumentUploaders())
  }, [dispatch])

  const loadData = useCallback(() => {
    dispatch(fetchDocuments(queryParams))
    dispatch(fetchDocumentFacets(queryParams.scope))
  }, [dispatch, queryParams])

  useEffect(() => {
    loadData()
  }, [loadData])

  const { refreshOpenDocument } = modals
  useDocumentsRealtime(
    useCallback(
      (documentId?: number) => {
        loadData()
        refreshOpenDocument(documentId)
      },
      [loadData, refreshOpenDocument]
    )
  )

  const deletion = useDocumentDeletion(loadData)
  const actions = useDocumentActions({
    reload: loadData,
    closeValidation: () => modals.setValidatingDoc(null),
    closeUpload: () => setShowUpload(false),
    refreshOpenDocument
  })

  const handleResetFilters = () => {
    filters.resetFilters()
    deletion.setSelectedRowIds([])
  }

  return {
    ...documentsState,
    ...filters,
    ...modals,
    ...deletion,
    ...actions,
    showUpload,
    setShowUpload,
    loadData,
    handleResetFilters
  }
}
