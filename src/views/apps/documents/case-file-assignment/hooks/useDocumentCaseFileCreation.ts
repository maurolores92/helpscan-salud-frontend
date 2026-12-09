import { useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useRouter } from 'next/router'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchPatientCaseFileOptions } from 'src/store/apps/caseFiles'
import { assignDocumentsPatient } from 'src/store/apps/documentTools'
import { CaseFilePayload } from 'src/types/apps/caseFileTypes'
import { DocumentItem } from 'src/types/apps/documentTypes'

/**
 * "Generar expediente" desde un PDF: asocia el documento al paciente, crea el expediente
 * (o reutiliza el que está en curso para esa prestación) y lleva a asociar las hojas.
 */
export const useDocumentCaseFileCreation = (reload: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const router = useRouter()
  const [document, setDocument] = useState<DocumentItem | null>(null)
  const patientIdRef = useRef<number | null>(null)

  const findExisting = async (payload: CaseFilePayload): Promise<number | null> => {
    patientIdRef.current = payload.patientId
    const caseFiles = await dispatch(fetchPatientCaseFileOptions(payload.patientId)).unwrap()

    return caseFiles.find(item => item.status === 'IN_PROGRESS' && item.benefitTypeId === payload.benefitTypeId)?.id ?? null
  }

  const associateDocument = async (doc: DocumentItem, patientId: number | null) => {
    if (!patientId || doc.patientId === patientId) return
    try {
      await dispatch(assignDocumentsPatient({ documentIds: [doc.id], patientId })).unwrap()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo asociar el documento al paciente'))
    }
  }

  const onCreated = async (caseFileId: number) => {
    const doc = document
    setDocument(null)
    if (!doc) return
    await associateDocument(doc, patientIdRef.current)
    reload()
    await router.push((doc.pageCount ?? 0) > 1 ? `/documents/${doc.id}/split?caseFileId=${caseFileId}` : `/case-files/${caseFileId}`)
  }

  return {
    document,
    open: Boolean(document),
    openForDocument: (doc: DocumentItem) => setDocument(doc),
    close: () => setDocument(null),
    initialPatient: document ? (document.patient ?? document.suggestedPatient ?? null) : null,
    findExisting,
    onCreated
  }
}
