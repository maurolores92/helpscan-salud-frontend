import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { saveCaseFilePageSelections } from 'src/store/apps/caseFiles'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'
import { groupsToSelections, serializeGroups, SplitGroupInput } from '../splitCaseFileMapping'

/**
 * Guarda en el expediente qué hojas corresponden a cada tipo de documento.
 * No genera archivos: eso se hace desde el expediente cuando está completo.
 */
export const useSplitSave = (documentId: number | null, detail: CaseFileDetail | null, groups: SplitGroupInput[], onSaved: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [savedKey, setSavedKey] = useState(() => serializeGroups([]))
  const [saving, setSaving] = useState(false)

  /** Guarda la asociación; devuelve si se pudo guardar. */
  const save = async (): Promise<boolean> => {
    if (!documentId || !detail) return false
    const { selections, unmatched } = groupsToSelections(groups, detail)
    if (unmatched) {
      toast.error(`${unmatched} ${unmatched === 1 ? 'grupo no tiene' : 'grupos no tienen'} un tipo de documento del expediente`)

      return false
    }
    setSaving(true)
    try {
      const result = await dispatch(saveCaseFilePageSelections({ caseFileId: detail.id, documentId, selections })).unwrap()
      setSavedKey(serializeGroups(groups))
      toast.success('Hojas asociadas guardadas en el expediente')
      if (result.progress.isComplete) toast.success('¡Expediente completo! Ya podés generar los documentos desde el expediente.')
      onSaved()

      return true
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo guardar la asociación'))

      return false
    } finally {
      setSaving(false)
    }
  }

  return {
    save,
    saving,
    dirty: serializeGroups(groups) !== savedKey,
    markSaved: (saved: SplitGroupInput[]) => setSavedKey(serializeGroups(saved))
  }
}
