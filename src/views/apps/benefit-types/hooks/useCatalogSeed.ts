import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchBenefitTypes, fetchDocumentTypes, seedCatalogDefaults } from 'src/store/apps/benefitCatalog'

/** Carga el catálogo sugerido (IOMA) y refresca ambos listados. */
export const useCatalogSeed = () => {
  const dispatch = useDispatch<AppDispatch>()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const seed = async () => {
    setSeeding(true)
    try {
      const result = await dispatch(seedCatalogDefaults()).unwrap()
      const created = result.documentTypesCreated + result.benefitTypesCreated
      toast.success(
        created
          ? `Se cargaron ${result.documentTypesCreated} tipos de documento y ${result.benefitTypesCreated} tipos de prestación`
          : 'El catálogo sugerido ya estaba cargado'
      )
      dispatch(fetchDocumentTypes())
      dispatch(fetchBenefitTypes())
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo cargar el catálogo sugerido'))
    } finally {
      setSeeding(false)
      setConfirmOpen(false)
    }
  }

  return { confirmOpen, openConfirm: () => setConfirmOpen(true), closeConfirm: () => setConfirmOpen(false), seeding, seed }
}
