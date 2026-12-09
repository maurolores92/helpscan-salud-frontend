import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchCaseFileById } from 'src/store/apps/caseFiles'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'

interface LoadResult {
  id: number
  detail: CaseFileDetail | null
  error: string | null
}

/** Carga del expediente con su checklist; `reload` lo vuelve a pedir tras adjuntar o quitar documentos. */
export const useCaseFileDetail = (caseFileId: number | null) => {
  const dispatch = useDispatch<AppDispatch>()
  const [result, setResult] = useState<LoadResult | null>(null)

  const reload = useCallback(async () => {
    if (!caseFileId) return
    try {
      const detail = await dispatch(fetchCaseFileById(caseFileId)).unwrap()
      setResult({ id: caseFileId, detail, error: null })
    } catch (err) {
      setResult({ id: caseFileId, detail: null, error: getRejectionMessage(err, 'No se pudo cargar el expediente') })
    }
  }, [caseFileId, dispatch])

  useEffect(() => {
    if (!caseFileId) return

    let cancelled = false
    dispatch(fetchCaseFileById(caseFileId))
      .unwrap()
      .then(detail => !cancelled && setResult({ id: caseFileId, detail, error: null }))
      .catch(err => !cancelled && setResult({ id: caseFileId, detail: null, error: getRejectionMessage(err, 'No se pudo cargar el expediente') }))

    return () => {
      cancelled = true
    }
  }, [caseFileId, dispatch])

  const current = result?.id === caseFileId ? result : null

  return {
    detail: current?.detail ?? null,
    error: caseFileId ? current?.error ?? null : 'Expediente inválido',
    loading: Boolean(caseFileId) && !current,
    reload
  }
}
