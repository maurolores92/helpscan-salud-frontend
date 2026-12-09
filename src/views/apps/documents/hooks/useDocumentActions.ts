import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import {
  rejectDocument,
  reprocessDocument,
  syncFtpDocuments,
  uploadMultipleDocuments,
  validateDocument
} from 'src/store/apps/documents'
import { DocumentItem, ValidateDocumentPayload } from 'src/types/apps/documentTypes'

interface UploadResult {
  total?: number
  successCount?: number
  failedCount?: number
  errors?: { fileName: string; reason: string }[]
}

interface FtpSyncResult {
  syncedCount?: number
  imported?: number
  quotaReached?: boolean
  skippedByQuotaCount?: number
}

interface DocumentActionsOptions {
  reload: () => void
  closeValidation: () => void
  closeUpload: () => void
  refreshOpenDocument: (documentId?: number) => void
}

const REPROCESS_REFRESH_DELAY_MS = 1500

const errorMessage = (err: unknown, fallback: string) => (err as { message?: string })?.message || fallback

const notifyUploadResult = (res: UploadResult, requestedCount: number) => {
  const failed = res?.failedCount ?? 0
  const succeeded = res?.successCount ?? requestedCount

  if (failed > 0 && succeeded === 0) {
    toast.error(`No se pudo subir ningún archivo: ${res.errors?.[0]?.reason || 'Error al procesar los archivos'}`)

    return
  }
  if (failed > 0) {
    toast.success(`Se subieron ${succeeded} de ${res.total} documento(s) correctamente`)
    const details = res.errors?.map(e => `${e.fileName}: ${e.reason}`).join(' | ')
    toast.error(`${failed} archivo(s) omitido(s): ${details}`, { duration: 6000 })

    return
  }
  toast.success(
    succeeded === 1
      ? 'PDF subido e ingresado a la cola de procesamiento'
      : `Se subieron ${succeeded} documentos PDF e ingresaron a la cola de procesamiento`
  )
}

/** Acciones de escritura sobre documentos: carga, sincronización FTP, reproceso, validación y rechazo. */
export const useDocumentActions = ({ reload, closeValidation, closeUpload, refreshOpenDocument }: DocumentActionsOptions) => {
  const dispatch = useDispatch<AppDispatch>()

  const handleUpload = async (files: File[] | File) => {
    const fileList = Array.isArray(files) ? files : [files]
    if (fileList.length === 0) return

    const formData = new FormData()
    fileList.forEach(file => formData.append('files', file))

    try {
      const res = (await dispatch(uploadMultipleDocuments(formData)).unwrap()) as UploadResult
      notifyUploadResult(res, fileList.length)
      closeUpload()
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al subir los archivos PDF'))
    }
  }

  const handleSyncFtp = async () => {
    try {
      const res = (await dispatch(syncFtpDocuments()).unwrap()) as FtpSyncResult
      if (res?.quotaReached) {
        toast.error(
          `Bandeja sincronizó ${res.syncedCount || 0} archivo(s), pero ${res.skippedByQuotaCount || 0} pasaron a cuarentena por límite de plan.`
        )
      } else {
        toast.success(`Bandeja sincronizada: ${res?.syncedCount ?? res?.imported ?? 0} nuevo(s) PDF(s) en procesamiento`)
      }
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al sincronizar bandeja SFTP / local'))
    }
  }

  const handleReprocess = async (doc: DocumentItem) => {
    try {
      await dispatch(reprocessDocument(doc.id)).unwrap()
      toast.success(`Reprocesando '${doc.originalName}'...`)
      reload()
      setTimeout(() => refreshOpenDocument(doc.id), REPROCESS_REFRESH_DELAY_MS)
    } catch (err) {
      toast.error(errorMessage(err, 'Error al reprocesar el documento'))
    }
  }

  const handleValidate = async (payload: ValidateDocumentPayload) => {
    try {
      await dispatch(validateDocument(payload)).unwrap()
      toast.success('Documento validado correctamente')
      closeValidation()
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al validar el documento'))
    }
  }

  const handleReject = async (id: number, reason: string) => {
    try {
      await dispatch(rejectDocument({ id, reason })).unwrap()
      toast.success('Documento marcado como rechazado')
      closeValidation()
      reload()
    } catch (err) {
      toast.error(errorMessage(err, 'Error al rechazar el documento'))
    }
  }

  return { handleUpload, handleSyncFtp, handleReprocess, handleValidate, handleReject }
}
