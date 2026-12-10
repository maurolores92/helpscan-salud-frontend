import { useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { buildSignatureCaption, buildSignerName } from 'src/components/signature/signatureCaption'
import { useAuth } from 'src/hooks/useAuth'
import { useImageAspect } from 'src/hooks/useImageAspect'
import { useMySignature } from 'src/hooks/useMySignature'
import type { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { signDocument } from 'src/store/apps/documentSignatures'
import type { SignatureBox, SignaturePlacement, SignDocumentResponse } from 'src/types/apps/documentSignatureTypes'

interface UseDocumentSigningParams {
  documentId: number | null
  /** El visor está abierto: recién ahí se descarga la firma del usuario. */
  enabled: boolean
  onSigned: (result: SignDocumentResponse) => void
}

/**
 * Flujo "Agregar firma": ubicar la firma del usuario logueado sobre una hoja, confirmar y firmar.
 * Si el usuario todavía no tiene firma, primero se le pide que la dibuje.
 */
export const useDocumentSigning = ({ documentId, enabled, onSigned }: UseDocumentSigningParams) => {
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useAuth()
  const mySignature = useMySignature(enabled)
  const imageAspect = useImageAspect(mySignature.signature)
  const [placing, setPlacing] = useState(false)
  const [placement, setPlacement] = useState<SignaturePlacement | null>(null)
  const [setupOpen, setSetupOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const signerName = buildSignerName(user)
  const captionLines = useMemo(() => buildSignatureCaption(signerName, new Date()), [signerName])

  const start = () => {
    if (mySignature.signature) {
      setPlacing(true)

      return
    }
    setSetupOpen(true)
  }

  const saveNewSignature = async (dataUrl: string) => {
    if (!(await mySignature.save(dataUrl))) return
    setSetupOpen(false)
    setPlacing(true)
  }

  const cancel = () => {
    setPlacing(false)
    setPlacement(null)
    setConfirmOpen(false)
  }

  const placeOnPage = (page: number, box: SignatureBox) => setPlacement({ page, ...box })

  const confirm = async () => {
    if (!documentId || !placement) return
    setSubmitting(true)
    try {
      const result = await dispatch(signDocument({ documentId, placement })).unwrap()
      toast.success('Documento firmado electrónicamente')
      cancel()
      onSigned(result)
    } catch (error) {
      toast.error(getRejectionMessage(error, 'No se pudo firmar el documento'))
    } finally {
      setSubmitting(false)
    }
  }

  return {
    signature: mySignature.signature,
    loadingSignature: mySignature.loading,
    savingSignature: mySignature.saving,
    imageAspect,
    captionLines,
    placing,
    placement,
    setupOpen,
    confirmOpen,
    submitting,
    start,
    cancel,
    placeOnPage,
    saveNewSignature,
    closeSetup: () => setSetupOpen(false),
    requestConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    confirm
  }
}

export type DocumentSigningState = ReturnType<typeof useDocumentSigning>
