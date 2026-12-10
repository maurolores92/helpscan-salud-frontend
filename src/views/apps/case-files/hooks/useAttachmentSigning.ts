import { useState } from 'react'
import { useDocumentSigning } from 'src/hooks/useDocumentSigning'
import { usePdfDocumentProxy } from 'src/hooks/usePdfDocumentProxy'
import { usePdfPagePreview } from 'src/hooks/usePdfPagePreview'
import type { SignTarget } from '../signableAttachments'

/**
 * "Agregar firma" desde la documentación requerida: abre el PDF del adjunto en el visor
 * y, al firmar, recarga el expediente (la primera firma reemplaza al original por la copia firmada;
 * las siguientes se suman a esa copia).
 */
export const useAttachmentSigning = (reload: () => Promise<void>) => {
  const [target, setTarget] = useState<SignTarget | null>(null)
  const pdf = usePdfDocumentProxy(target?.documentId ?? null)
  const preview = usePdfPagePreview(pdf.pageCount)

  const signing = useDocumentSigning({
    documentId: target?.documentId ?? null,
    pageCount: pdf.pageCount,
    enabled: Boolean(target),
    // Al firmar, el flujo ya se cerró (signing.cancel): solo falta cerrar el visor y recargar.
    onSigned: () => {
      preview.close()
      setTarget(null)
      void reload()
    }
  })

  const open = (next: SignTarget) => {
    setTarget(next)
    preview.open(1)
  }

  const close = () => {
    signing.cancel()
    preview.close()
    setTarget(null)
  }

  return { target, pdf, preview, signing, open, close }
}

export type AttachmentSigning = ReturnType<typeof useAttachmentSigning>
