import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { attachCaseFileDocument, detachCaseFileDocument, uploadCaseFilePdf } from 'src/store/apps/caseFiles'
import { CaseFileAttachment, ChecklistProgress } from 'src/types/apps/caseFileTypes'

export interface PendingDetach {
  attachment: CaseFileAttachment
  requirementName: string
}

const announceCompletion = (wasComplete: boolean, progress?: ChecklistProgress) => {
  if (!wasComplete && progress?.isComplete) {
    toast.success('¡Expediente completo! Ya reúne todos los documentos obligatorios.', { duration: 6000 })
  }
}

/** Adjuntar (subiendo PDFs o vinculando existentes) y quitar documentos de los requisitos del expediente. */
export const useCaseFileAttachments = (caseFileId: number, wasComplete: boolean, onChanged: () => Promise<void>) => {
  const dispatch = useDispatch<AppDispatch>()
  const [busyRequirementId, setBusyRequirementId] = useState<number | null>(null)
  const [pendingDetach, setPendingDetach] = useState<PendingDetach | null>(null)
  const [detaching, setDetaching] = useState(false)

  const attach = (requirementId: number, documentId: number) =>
    dispatch(attachCaseFileDocument({ caseFileId, requirementId, documentId })).unwrap()

  /** Sube los PDFs uno por uno (respetando el orden elegido) y los adjunta al requisito. */
  const uploadAndAttach = async (requirementId: number, files: File[]) => {
    setBusyRequirementId(requirementId)
    let lastProgress: ChecklistProgress | undefined
    let attachedCount = 0
    for (const file of files) {
      try {
        const uploaded = await dispatch(uploadCaseFilePdf(file)).unwrap()
        lastProgress = (await attach(requirementId, uploaded.id)).progress
        attachedCount++
      } catch (err) {
        toast.error(`${file.name}: ${getRejectionMessage(err, 'no se pudo cargar')}`)
      }
    }
    setBusyRequirementId(null)
    if (attachedCount) toast.success(attachedCount === 1 ? 'Documento cargado' : `${attachedCount} documentos cargados`)
    announceCompletion(wasComplete, lastProgress)
    await onChanged()
  }

  const linkExisting = async (requirementId: number, documentId: number) => {
    setBusyRequirementId(requirementId)
    try {
      const { progress } = await attach(requirementId, documentId)
      toast.success('Documento vinculado')
      announceCompletion(wasComplete, progress)
      await onChanged()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo vincular el documento'))
    } finally {
      setBusyRequirementId(null)
    }
  }

  const confirmDetach = async () => {
    if (!pendingDetach) return
    setDetaching(true)
    try {
      await dispatch(detachCaseFileDocument({ caseFileId, attachmentId: pendingDetach.attachment.id })).unwrap()
      toast.success('Documento quitado del expediente')
      await onChanged()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo quitar el documento'))
    } finally {
      setDetaching(false)
      setPendingDetach(null)
    }
  }

  return {
    busyRequirementId,
    uploadAndAttach,
    linkExisting,
    pendingDetach,
    requestDetach: setPendingDetach,
    cancelDetach: () => setPendingDetach(null),
    confirmDetach,
    detaching
  }
}
