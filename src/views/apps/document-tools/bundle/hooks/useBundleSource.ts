import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchCaseFileById } from 'src/store/apps/caseFiles'
import { fetchDocumentsByIds } from 'src/store/apps/documentTools'
import { CaseFileDetail } from 'src/types/apps/caseFileTypes'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { BundleItem, DocumentBundleMode } from 'src/types/apps/documentToolsTypes'

export interface BundleSourceQuery {
  caseFileId: number | null
  documentIds: number[]
}

export interface BundleSource {
  key: string
  items: BundleItem[]
  defaultName: string
  defaultMode: DocumentBundleMode
  caseFileId: number | null
  error: string | null
}

const uniqueByDocument = (items: BundleItem[]) =>
  items.filter((item, index) => items.findIndex(other => other.documentId === item.documentId) === index)

const pagesLabel = (count?: number | null) => (count ? `${count} ${count === 1 ? 'hoja' : 'hojas'}` : '')

/** Entrega de un expediente: documentos en el orden del checklist de su prestación. */
const fromCaseFile = (caseFile: CaseFileDetail): Omit<BundleSource, 'key' | 'error'> => ({
  caseFileId: caseFile.id,
  defaultName: `Expediente ${caseFile.id} - ${caseFile.patient.lastName} ${caseFile.patient.firstName} - ${caseFile.benefitType.name}`,
  defaultMode: caseFile.benefitType.outputMode === 'SEPARATE_FILES' ? 'ZIP' : 'SINGLE_PDF',
  items: uniqueByDocument(caseFile.checklist.flatMap(item =>
    item.attachments
      // Las hojas asociadas sin generar apuntan al lote completo: no se entregan hasta generar su documento.
      .filter(attachment => attachment.document && !attachment.pages?.length)
      .map(attachment => ({
        documentId: attachment.document!.id,
        title: item.documentTypeName,
        subtitle: [attachment.document!.title || attachment.document!.originalName, pagesLabel(attachment.document!.pageCount)]
          .filter(Boolean)
          .join(' · '),
        pageCount: attachment.document!.pageCount
      }))
  ))
})

const fromDocuments = (documents: DocumentItem[]): Omit<BundleSource, 'key' | 'error'> => ({
  caseFileId: null,
  defaultName: 'Entrega de documentación',
  defaultMode: 'SINGLE_PDF',
  items: documents.map(doc => ({
    documentId: doc.id,
    title: doc.title || doc.originalName,
    subtitle: [doc.originalName, pagesLabel(doc.pageCount)].filter(Boolean).join(' · '),
    pageCount: doc.pageCount ?? null
  }))
})

/** Carga los documentos a entregar a partir de un expediente o de una selección de documentos. */
export const useBundleSource = ({ caseFileId, documentIds }: BundleSourceQuery) => {
  const dispatch = useDispatch<AppDispatch>()
  const [source, setSource] = useState<BundleSource | null>(null)
  const idsKey = documentIds.join(',')
  const key = caseFileId ? `case-${caseFileId}` : `docs-${idsKey}`
  const hasInput = Boolean(caseFileId) || documentIds.length > 0

  useEffect(() => {
    if (!hasInput) return

    let cancelled = false
    const load = caseFileId
      ? dispatch(fetchCaseFileById(caseFileId)).unwrap().then(fromCaseFile)
      : dispatch(fetchDocumentsByIds(idsKey.split(',').map(Number))).unwrap().then(fromDocuments)
    load
      .then(result => !cancelled && setSource({ ...result, key, error: null }))
      .catch(
        err =>
          !cancelled &&
          setSource({ key, items: [], defaultName: '', defaultMode: 'SINGLE_PDF', caseFileId, error: getRejectionMessage(err, 'No se pudieron cargar los documentos') })
      )

    return () => {
      cancelled = true
    }
  }, [key, idsKey, caseFileId, hasInput, dispatch])

  const current = source?.key === key ? source : null

  return { source: current, loading: hasInput && !current, hasInput }
}
