import { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchBenefitTypes } from 'src/store/apps/benefitCatalog'
import { deleteCaseFile, fetchCaseFiles } from 'src/store/apps/caseFiles'
import { CaseFileListItem, CaseFileStatus } from 'src/types/apps/caseFileTypes'

/** Listado paginado de expedientes con filtros, alta y baja. */
export const useCaseFilesList = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { data, total, loading } = useSelector((state: RootState) => state.caseFiles)
  const benefitTypes = useSelector((state: RootState) => state.benefitCatalog.benefitTypes)

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<CaseFileStatus | ''>('')
  const [benefitTypeId, setBenefitTypeId] = useState<number | ''>('')
  const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 })
  const [formOpen, setFormOpen] = useState(false)
  const [toDelete, setToDelete] = useState<CaseFileListItem | null>(null)

  const loadCaseFiles = useCallback(() => {
    dispatch(
      fetchCaseFiles({
        search,
        status,
        benefitTypeId: benefitTypeId || undefined,
        page: paginationModel.page + 1,
        limit: paginationModel.pageSize
      })
    )
  }, [dispatch, search, status, benefitTypeId, paginationModel])

  useEffect(() => {
    loadCaseFiles()
  }, [loadCaseFiles])

  useEffect(() => {
    dispatch(fetchBenefitTypes())
  }, [dispatch])

  const resetToFirstPage = () => setPaginationModel(prev => ({ ...prev, page: 0 }))

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value)
    setPaginationModel(prev => ({ ...prev, page: 0 }))
  }, [])

  const handleStatusChange = (value: CaseFileStatus | '') => {
    setStatus(value)
    resetToFirstPage()
  }

  const handleBenefitTypeChange = (value: number | '') => {
    setBenefitTypeId(value)
    resetToFirstPage()
  }

  const handleDeleteConfirm = async () => {
    if (!toDelete) return
    try {
      await dispatch(deleteCaseFile(toDelete.id)).unwrap()
      toast.success('Expediente eliminado')
      loadCaseFiles()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo eliminar el expediente'))
    } finally {
      setToDelete(null)
    }
  }

  return {
    data,
    total,
    loading,
    benefitTypes,
    search,
    handleSearchChange,
    status,
    handleStatusChange,
    benefitTypeId,
    handleBenefitTypeChange,
    paginationModel,
    setPaginationModel,
    formOpen,
    openCreate: () => setFormOpen(true),
    closeForm: () => setFormOpen(false),
    toDelete,
    setToDelete,
    handleDeleteConfirm
  }
}
