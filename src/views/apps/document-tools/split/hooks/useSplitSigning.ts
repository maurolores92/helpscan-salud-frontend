import { useContext } from 'react'
import { useRouter } from 'next/router'
import { useDocumentSigning } from 'src/hooks/useDocumentSigning'
import type { PdfPagePreviewState } from 'src/hooks/usePdfPagePreview'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import type { SplitWorkspace } from './useSplitWorkspace'

/**
 * "Agregar firma" desde la hoja ampliada del lote. La primera firma crea un documento nuevo (el lote
 * firmado) y el área de trabajo pasa a ese documento conservando el expediente elegido. Las firmas
 * siguientes se suman al mismo documento: solo se vuelve a cargar.
 */
export const useSplitSigning = (workspace: SplitWorkspace, preview: PdfPagePreviewState) => {
  const router = useRouter()
  const canSignDocuments = useContext(AbilityContext).can('sign', 'documents')
  const document = workspace.document
  const canSign = canSignDocuments && Boolean(document)

  const signing = useDocumentSigning({
    documentId: document?.id ?? null,
    pageCount: workspace.pdf.pageCount,
    enabled: canSign && preview.page !== null,
    onSigned: result => {
      preview.close()
      if (result.document.id === document?.id) {
        workspace.reloadSignedDocument()

        return
      }
      const caseFileId = workspace.caseFile.caseFile?.id
      void router.replace({
        pathname: `/documents/${result.document.id}/split`,
        query: caseFileId ? { caseFileId } : {}
      })
    }
  })

  return {
    signing,
    canSign,
    isSigned: Boolean(document?.signedAt),
    signatureInfo: document?.signatureInfo ?? null
  }
}

export type SplitSigning = ReturnType<typeof useSplitSigning>
