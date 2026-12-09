import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { searchAttachableDocuments } from 'src/store/apps/caseFiles'
import { DocumentItem } from 'src/types/apps/documentTypes'

const DEBOUNCE_MS = 300

interface PickerResult {
  key: string
  documents: DocumentItem[]
}

/**
 * Búsqueda de documentos existentes para vincular a un requisito.
 * Oculta los asignados a otro paciente (el backend también lo valida).
 */
export const useDocumentPicker = (open: boolean, patientId: number) => {
  const dispatch = useDispatch<AppDispatch>()
  const [search, setSearch] = useState('')
  const [result, setResult] = useState<PickerResult | null>(null)
  const requestKey = `${open}|${search.trim()}`

  useEffect(() => {
    if (!open) return

    let cancelled = false
    const timer = setTimeout(() => {
      dispatch(searchAttachableDocuments(search.trim()))
        .unwrap()
        .then(documents => !cancelled && setResult({ key: requestKey, documents }))
        .catch(() => !cancelled && setResult({ key: requestKey, documents: [] }))
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [open, search, requestKey, dispatch])

  const documents = (result?.documents ?? []).filter(doc => !doc.patientId || doc.patientId === patientId)

  return { search, setSearch, documents, loading: open && result?.key !== requestKey }
}
