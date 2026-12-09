import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { generateCaseFileDocuments } from 'src/store/apps/caseFiles'

/** Expediente completo: convierte las hojas asociadas a cada tipo en documentos PDF propios. */
export const useCaseFileGeneration = (caseFileId: number, reload: () => Promise<void>) => {
  const dispatch = useDispatch<AppDispatch>()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [generating, setGenerating] = useState(false)

  const confirm = async () => {
    setGenerating(true)
    try {
      const result = await dispatch(generateCaseFileDocuments(caseFileId)).unwrap()
      toast.success(`Se generaron ${result.documents.length} documentos del expediente`)
      setConfirmOpen(false)
      await reload()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudieron generar los documentos'))
    } finally {
      setGenerating(false)
    }
  }

  return {
    confirmOpen,
    generating,
    request: () => setConfirmOpen(true),
    cancel: () => setConfirmOpen(false),
    confirm
  }
}
