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
  pageCount: number
  /** El visor está abierto: recién ahí se descarga la firma del usuario. */
  enabled: boolean
  onSigned: (result: SignDocumentResponse) => void
}

type PlacementsByPage = Record<number, SignatureBox>

/**
 * Flujo "Agregar firma": ubicar la firma del usuario logueado en una o varias hojas, confirmar y firmar.
 * Si el usuario todavía no tiene firma, primero se le pide que la dibuje.
 */
export const useDocumentSigning = ({ documentId, pageCount, enabled, onSigned }: UseDocumentSigningParams) => {
  const dispatch = useDispatch<AppDispatch>()
  const { user } = useAuth()
  const mySignature = useMySignature(enabled)
  const imageAspect = useImageAspect(mySignature.signature)
  const [placing, setPlacing] = useState(false)
  const [byPage, setByPage] = useState<PlacementsByPage>({})
  const [setupOpen, setSetupOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const signerName = buildSignerName(user)
  const captionLines = useMemo(() => buildSignatureCaption(signerName, new Date()), [signerName])
  const placements = useMemo<SignaturePlacement[]>(
    () =>
      Object.entries(byPage)
        .map(([page, box]) => ({ page: Number(page), ...box }))
        .sort((a, b) => a.page - b.page),
    [byPage]
  )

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
    setByPage({})
    setConfirmOpen(false)
  }

  const placeOnPage = (page: number, box: SignatureBox) => setByPage(current => ({ ...current, [page]: box }))

  const removeFromPage = (page: number) =>
    setByPage(current => Object.fromEntries(Object.entries(current).filter(([key]) => Number(key) !== page)))

  /** Copia la firma de esta hoja, en la misma posición, a las hojas que todavía no tienen una. */
  const repeatOnAllPages = (fromPage: number) =>
    setByPage(current => {
      const box = current[fromPage]
      if (!box) return current
      const filled: PlacementsByPage = {}
      for (let page = 1; page <= pageCount; page++) filled[page] = current[page] ?? box

      return filled
    })

  const confirm = async () => {
    if (!documentId || !placements.length) return
    setSubmitting(true)
    try {
      const result = await dispatch(signDocument({ documentId, placements })).unwrap()
      toast.success(
        placements.length === 1 ? 'Hoja firmada electrónicamente' : `${placements.length} hojas firmadas electrónicamente`
      )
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
    pageCount,
    placing,
    placements,
    placementOn: (page: number): SignatureBox | null => byPage[page] ?? null,
    setupOpen,
    confirmOpen,
    submitting,
    start,
    cancel,
    placeOnPage,
    removeFromPage,
    repeatOnAllPages,
    saveNewSignature,
    closeSetup: () => setSetupOpen(false),
    requestConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    confirm
  }
}

export type DocumentSigningState = ReturnType<typeof useDocumentSigning>
