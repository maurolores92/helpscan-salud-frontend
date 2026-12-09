import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { deleteDocumentType, fetchDocumentTypes } from 'src/store/apps/benefitCatalog'
import { ClinicalDocumentType } from 'src/types/apps/benefitCatalogTypes'

/** Listado de tipos de documento con búsqueda local, alta/edición y baja. */
export const useDocumentTypesList = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { documentTypes, loadingDocumentTypes } = useSelector((state: RootState) => state.benefitCatalog)
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ClinicalDocumentType | null>(null)
  const [toDelete, setToDelete] = useState<ClinicalDocumentType | null>(null)

  useEffect(() => {
    dispatch(fetchDocumentTypes())
  }, [dispatch])

  const rows = useMemo(() => {
    const term = search.trim().toLowerCase()

    return term ? documentTypes.filter(type => type.name.toLowerCase().includes(term)) : documentTypes
  }, [documentTypes, search])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (type: ClinicalDocumentType) => {
    setEditing(type)
    setFormOpen(true)
  }

  const handleSaved = () => {
    setFormOpen(false)
    dispatch(fetchDocumentTypes())
  }

  const handleDeleteConfirm = async () => {
    if (!toDelete) return
    try {
      await dispatch(deleteDocumentType(toDelete.id)).unwrap()
      toast.success('Tipo de documento eliminado')
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo eliminar el tipo de documento'))
    } finally {
      setToDelete(null)
    }
  }

  return {
    rows,
    loading: loadingDocumentTypes,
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
