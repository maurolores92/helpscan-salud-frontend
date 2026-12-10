import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from 'src/store'
import { fetchDocumentTypes } from 'src/store/apps/benefitCatalog'
import { fetchDocumentById } from 'src/store/apps/documents'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { buildCaseFileTypeOptions, selectionsToGroups } from '../splitCaseFileMapping'
import { useDiscardedPages } from './useDiscardedPages'
import { usePageSelection } from './usePageSelection'
import { usePdfDocumentProxy } from 'src/hooks/usePdfDocumentProxy'
import { useSplitCaseFile } from './useSplitCaseFile'
import { useSplitGroups } from './useSplitGroups'
import { useSplitSave } from './useSplitSave'
import { useSplitSuggestion } from './useSplitSuggestion'
import { useUnassignedPagesPrompt } from './useUnassignedPagesPrompt'

/**
 * Orquesta el área de trabajo de "Separar hojas": se asocian hojas del PDF a los tipos de
 * documento del expediente y se guardan, sin generar archivos.
 */
export const useSplitWorkspace = (documentId: number | null, initialCaseFileId: number | null = null) => {
  const dispatch = useDispatch<AppDispatch>()
  const documentTypes = useSelector((state: RootState) => state.benefitCatalog.documentTypes)
  const [document, setDocument] = useState<DocumentItem | null>(null)
  const [appliedKey, setAppliedKey] = useState<string | null>(null)

  // Sube al firmar hojas: el PDF cambia pero el documento es el mismo.
  const [pdfRevision, setPdfRevision] = useState(0)
  const pdf = usePdfDocumentProxy(documentId, pdfRevision)
  const selection = usePageSelection()
  const discarded = useDiscardedPages(documentId)
  const groups = useSplitGroups(pdf.pageCount, discarded.discardedPages)
  const suggestion = useSplitSuggestion(documentId, groups.groups.length > 0, groups.replaceGroups)
  const caseFile = useSplitCaseFile(documentId, document?.patientId ?? document?.suggestedPatientId ?? null, initialCaseFileId)
  const detail = caseFile.loaded?.detail ?? null
  const save = useSplitSave(documentId, detail, groups.groups, () => {
    caseFile.reload()
    discarded.reload()
  })
  const unassignedPrompt = useUnassignedPagesPrompt({
    pageCount: pdf.pageCount,
    ownership: groups.ownership,
    caseFileId: caseFile.caseFile?.id ?? null,
    discarded,
    save: save.save
  })

  // Al cargar el expediente, se muestran las hojas que ya estaban asociadas (ajuste durante el render).
  const loaded = caseFile.loaded
  if (loaded && loaded.key !== appliedKey) {
    const saved = selectionsToGroups(loaded.selections, loaded.detail)
    setAppliedKey(loaded.key)
    groups.loadGroups(saved)
    save.markSaved(saved)
  }

  const loadDocument = useCallback(() => {
    if (!documentId) return
    dispatch(fetchDocumentById(documentId))
      .unwrap()
      .then(result => setDocument(result as DocumentItem))
      .catch(() => setDocument(null))
  }, [dispatch, documentId])

  useEffect(() => {
    dispatch(fetchDocumentTypes())
    loadDocument()
  }, [dispatch, loadDocument])

  /** Después de sumar firmas al mismo documento: se vuelven a leer sus datos y su PDF. */
  const reloadSignedDocument = () => {
    loadDocument()
    setPdfRevision(revision => revision + 1)
  }

  const typeNames = useMemo(() => new Map(documentTypes.map(type => [type.id, type.name])), [documentTypes])
  const typeOptions = useMemo(() => (detail && documentId ? buildCaseFileTypeOptions(detail, documentId) : []), [detail, documentId])

  /** Ejecuta una acción sobre la selección actual (sin las hojas descartadas) y la limpia. */
  const withSelection = (action: (pages: number[]) => void) => () => {
    action(selection.selected.filter(page => !discarded.isDiscarded(page)))
    selection.clearSelection()
  }

  /** Confirmado el descarte, las hojas salen de sus grupos y de la selección. */
  const confirmDiscard = async () => {
    const pages = discarded.pending ?? []
    if (!(await discarded.confirmDiscard())) return
    groups.removePages(pages)
    selection.clearSelection()
  }

  const restoreSelection = async () => {
    if (await discarded.restorePages(selection.selected)) selection.clearSelection()
  }

  return {
    document,
    pdf,
    selection,
    groups,
    suggestion,
    caseFile,
    save,
    discarded,
    unassignedPrompt,
    typeNames,
    typeOptions,
    createGroupFromSelection: (typeId: number | null) => withSelection(pages => groups.createGroup(pages, typeId))(),
    addSelectionToGroup: (key: string) => withSelection(pages => groups.addToGroup(key, pages))(),
    removeSelectionFromGroups: withSelection(groups.removePages),
    discardSelection: () => discarded.requestDiscard(selection.selected),
    restoreSelection,
    confirmDiscard,
    reloadSignedDocument
  }
}

export type SplitWorkspace = ReturnType<typeof useSplitWorkspace>
