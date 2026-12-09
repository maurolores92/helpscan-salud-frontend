import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { fetchCaseFileById, fetchPatientCaseFileOptions } from 'src/store/apps/caseFiles'
import { CaseFileDetail, CaseFileListItem } from 'src/types/apps/caseFileTypes'

/** Expediente por defecto entre los del paciente: en curso primero, si no el más reciente. */
const pickDefaultCaseFile = (caseFiles: CaseFileListItem[]): number | null =>
  (caseFiles.find(caseFile => caseFile.status === 'IN_PROGRESS') ?? caseFiles[0])?.id ?? null

/**
 * Expedientes de un paciente y el detalle (checklist) del expediente elegido.
 * Cada dato se guarda junto con la clave que lo originó, así un cambio de paciente
 * nunca muestra datos del anterior.
 */
export const usePatientCaseFile = (patientId: number | null) => {
  const dispatch = useDispatch<AppDispatch>()
  const [loadedCaseFiles, setLoadedCaseFiles] = useState<{ patientId: number; items: CaseFileListItem[] } | null>(null)
  const [chosen, setChosen] = useState<{ patientId: number; caseFileId: number | null } | null>(null)
  const [loadedDetail, setLoadedDetail] = useState<{ caseFileId: number; detail: CaseFileDetail | null } | null>(null)

  const caseFiles = patientId && loadedCaseFiles?.patientId === patientId ? loadedCaseFiles.items : []
  const caseFileId = patientId && chosen?.patientId === patientId ? chosen.caseFileId : pickDefaultCaseFile(caseFiles)
  const detail = caseFileId && loadedDetail?.caseFileId === caseFileId ? loadedDetail.detail : null
  const loading = Boolean(caseFileId) && loadedDetail?.caseFileId !== caseFileId

  useEffect(() => {
    if (!patientId) return
    let cancelled = false
    dispatch(fetchPatientCaseFileOptions(patientId))
      .unwrap()
      .then(items => !cancelled && setLoadedCaseFiles({ patientId, items }))
      .catch(() => !cancelled && setLoadedCaseFiles({ patientId, items: [] }))

    return () => {
      cancelled = true
    }
  }, [dispatch, patientId])

  const loadDetail = useCallback(
    async (id: number) => {
      try {
        setLoadedDetail({ caseFileId: id, detail: await dispatch(fetchCaseFileById(id)).unwrap() })
      } catch {
        setLoadedDetail({ caseFileId: id, detail: null })
      }
    },
    [dispatch]
  )

  useEffect(() => {
    if (!caseFileId) return
    let cancelled = false
    dispatch(fetchCaseFileById(caseFileId))
      .unwrap()
      .then(result => !cancelled && setLoadedDetail({ caseFileId, detail: result }))
      .catch(() => !cancelled && setLoadedDetail({ caseFileId, detail: null }))

    return () => {
      cancelled = true
    }
  }, [dispatch, caseFileId])

  return {
    caseFiles,
    caseFileId,
    setCaseFileId: (id: number | null) => patientId && setChosen({ patientId, caseFileId: id }),
    detail,
    loading,
    reloadDetail: () => (caseFileId ? loadDetail(caseFileId) : Promise.resolve())
  }
}
