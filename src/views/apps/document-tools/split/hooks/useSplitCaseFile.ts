import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import {
  fetchCaseFileById,
  fetchCaseFilePageSelections,
  fetchDocumentCaseFiles,
  fetchPatientCaseFileOptions
} from 'src/store/apps/caseFiles'
import { CaseFileDetail, CaseFileListItem, CaseFilePageSelection } from 'src/types/apps/caseFileTypes'

export interface LoadedCaseFile {
  /** Cambia en cada carga: permite aplicar las selecciones guardadas una sola vez. */
  key: string
  caseFileId: number
  detail: CaseFileDetail
  selections: CaseFilePageSelection[]
}

/**
 * Expediente por defecto: el de la URL; si no, aquel donde el documento ya está (para poder corregir
 * una asociación); si no, el expediente en curso del paciente (si tiene uno solo).
 */
const suggestCaseFile = async (dispatch: AppDispatch, documentId: number | null, patientId: number | null) => {
  if (documentId) {
    const containing = await dispatch(fetchDocumentCaseFiles(documentId)).unwrap()
    if (containing.length > 0) return containing[0]
  }
  if (!patientId) return null
  const list = await dispatch(fetchPatientCaseFileOptions(patientId)).unwrap()
  const open = list.filter(item => item.status === 'IN_PROGRESS')

  return open.length === 1 ? open[0] : null
}

/** Expediente destino de las hojas, con su checklist y las hojas ya asociadas de este documento. */
export const useSplitCaseFile = (documentId: number | null, patientId: number | null, initialCaseFileId: number | null = null) => {
  const dispatch = useDispatch<AppDispatch>()
  const [picked, setPicked] = useState<CaseFileListItem | null | undefined>(undefined)
  const [suggested, setSuggested] = useState<{ key: string; option: CaseFileListItem | null } | null>(null)
  const suggestionKey = `${documentId}-${patientId}`
  const [version, setVersion] = useState(0)
  const [loaded, setLoaded] = useState<LoadedCaseFile | null>(null)

  useEffect(() => {
    if (!initialCaseFileId) return
    let cancelled = false
    dispatch(fetchCaseFileById(initialCaseFileId))
      .unwrap()
      .then(detail => !cancelled && setPicked(prev => (prev === undefined ? detail : prev)))
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [dispatch, initialCaseFileId])

  useEffect(() => {
    if ((!documentId && !patientId) || initialCaseFileId) return
    let cancelled = false
    suggestCaseFile(dispatch, documentId, patientId)
      .then(option => !cancelled && setSuggested({ key: suggestionKey, option }))
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [dispatch, documentId, patientId, initialCaseFileId, suggestionKey])

  const caseFile = picked !== undefined ? picked : suggested?.key === suggestionKey ? suggested.option : null
  const caseFileId = caseFile?.id ?? null
  const requestKey = `${caseFileId}-${version}`

  useEffect(() => {
    if (!caseFileId || !documentId) return
    let cancelled = false
    Promise.all([
      dispatch(fetchCaseFileById(caseFileId)).unwrap(),
      dispatch(fetchCaseFilePageSelections({ caseFileId, documentId })).unwrap()
    ])
      .then(([detail, selections]) => !cancelled && setLoaded({ key: requestKey, caseFileId, detail, selections }))
      .catch(err => !cancelled && toast.error(getRejectionMessage(err, 'No se pudo cargar el expediente')))

    return () => {
      cancelled = true
    }
  }, [caseFileId, documentId, requestKey, dispatch])

  const current = loaded?.caseFileId === caseFileId ? loaded : null

  return {
    caseFile,
    choose: (value: CaseFileListItem | null) => setPicked(value),
    loaded: current,
    loading: Boolean(caseFileId) && current?.key !== requestKey,
    reload: () => setVersion(prev => prev + 1)
  }
}
