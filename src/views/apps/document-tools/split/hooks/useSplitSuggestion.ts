import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { suggestSplitGroups } from 'src/store/apps/documentTools'
import { SplitSuggestionGroup } from 'src/types/apps/documentToolsTypes'

/**
 * Pide a la IA una sugerencia de grupos de hojas. Si ya hay grupos armados,
 * primero se confirma porque la sugerencia los reemplaza.
 */
export const useSplitSuggestion = (
  documentId: number | null,
  hasGroups: boolean,
  onApply: (groups: SplitSuggestionGroup[]) => void
) => {
  const dispatch = useDispatch<AppDispatch>()
  const [suggesting, setSuggesting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const run = async () => {
    setConfirmOpen(false)
    if (!documentId) return
    setSuggesting(true)
    try {
      const result = await dispatch(suggestSplitGroups(documentId)).unwrap()
      if (!result.groups.length) {
        toast('La IA no encontró cómo separar este PDF. Armá los grupos a mano.', { icon: 'ℹ️' })

        return
      }
      onApply(result.groups)
      toast.success(`La IA sugirió ${result.groups.length} documentos. Revisalos antes de generar.`)
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo obtener la sugerencia de la IA'))
    } finally {
      setSuggesting(false)
    }
  }

  return {
    suggesting,
    confirmOpen,
    request: () => (hasGroups ? setConfirmOpen(true) : void run()),
    confirm: () => void run(),
    cancel: () => setConfirmOpen(false)
  }
}
