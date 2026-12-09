import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { deleteBenefitType, fetchBenefitTypes } from 'src/store/apps/benefitCatalog'
import { BenefitType } from 'src/types/apps/benefitCatalogTypes'

/** Listado de tipos de prestación con búsqueda local, alta/edición y baja. */
export const useBenefitTypesList = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { benefitTypes, loadingBenefitTypes } = useSelector((state: RootState) => state.benefitCatalog)
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<BenefitType | null>(null)
  const [toDelete, setToDelete] = useState<BenefitType | null>(null)

  useEffect(() => {
    dispatch(fetchBenefitTypes())
  }, [dispatch])

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()

    return term ? benefitTypes.filter(type => type.name.toLowerCase().includes(term)) : benefitTypes
  }, [benefitTypes, search])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (type: BenefitType) => {
    setEditing(type)
    setFormOpen(true)
  }

  const handleSaved = () => {
    setFormOpen(false)
    dispatch(fetchBenefitTypes())
  }

  const handleDeleteConfirm = async () => {
    if (!toDelete) return
    try {
      await dispatch(deleteBenefitType(toDelete.id)).unwrap()
      toast.success('Tipo de prestación eliminado')
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo eliminar el tipo de prestación'))
    } finally {
      setToDelete(null)
    }
  }

  return {
    rows,
    loading: loadingBenefitTypes,
    search,
    setSearch,
    formOpen,
    editing,
    openCreate,
    openEdit,
    closeForm: () => setFormOpen(false),
    handleSaved,
    toDelete,
    setToDelete,
    handleDeleteConfirm
  }
}
