import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch, RootState } from 'src/store'
import { fetchDocumentTypes } from 'src/store/apps/benefitCatalog'
import { fetchDocumentById } from 'src/store/apps/documents'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { buildCaseFileTypeOptions, selectionsToGroups } from '../splitCaseFileMapping'
import { usePageSelection } from './usePageSelection'
import { usePdfDocumentProxy } from './usePdfDocumentProxy'
import { useSplitCaseFile } from './useSplitCaseFile'
import { useSplitGroups } from './useSplitGroups'
import { useSplitSave } from './useSplitSave'
import { useSplitSuggestion } from './useSplitSuggestion'

/**
 * Orquesta el área de trabajo de "Separar hojas": se asocian hojas del PDF a los tipos de
 * documento del expediente y se guardan, sin generar archivos.
 */
export const useSplitWorkspace = (documentId: number | null, initialCaseFileId: number | null = null) => {
  const dispatch = useDispatch<AppDispatch>()
  const documentTypes = useSelector((state: RootState) => state.benefitCatalog.documentTypes)
  const [document, setDocument] = useState<DocumentItem | null>(null)
  const [appliedKey, setAppliedKey] = useState<string | null>(null)

  const pdf = usePdfDocumentProxy(documentId)
  const selection = usePageSelection()
  const groups = useSplitGroups(pdf.pageCount)
  const suggestion = useSplitSuggestion(documentId, groups.groups.length > 0, groups.replaceGroups)
  const caseFile = useSplitCaseFile(documentId, document?.patientId ?? document?.suggestedPatientId ?? null, initialCaseFileId)
  const detail = caseFile.loaded?.detail ?? null
  const save = useSplitSave(documentId, detail, groups.groups, caseFile.reload)

  // Al cargar el expediente, se muestran las hojas que ya estaban asociadas (ajuste durante el render).
  const loaded = caseFile.loaded
  if (loaded && loaded.key !== appliedKey) {
    const saved = selectionsToGroups(loaded.selections, loaded.detail)
    setAppliedKey(loaded.key)
    groups.loadGroups(saved)
    save.markSaved(saved)
  }

  useEffect(() => {
    dispatch(fetchDocumentTypes())
    if (!documentId) return
    dispatch(fetchDocumentById(documentId))
      .unwrap()
      .then(result => setDocument(result as DocumentItem))
      .catch(() => setDocument(null))
  }, [dispatch, documentId])

  const typeNames = useMemo(() => new Map(documentTypes.map(type => [type.id, type.name])), [documentTypes])
  const typeOptions = useMemo(() => (detail && documentId ? buildCaseFileTypeOptions(detail, documentId) : []), [detail, documentId])

  /** Ejecuta una acción sobre la selección actual y la limpia. */
  const withSelection = (action: (pages: number[]) => void) => () => {
    action(selection.selected)
    selection.clearSelection()
  }

  return {
    document,
    pdf,
    selection,
    groups,
    suggestion,
    caseFile,
    save,
    typeNames,
    typeOptions,
    createGroupFromSelection: (typeId: number | null) => withSelection(pages => groups.createGroup(pages, typeId))(),
    addSelectionToGroup: (key: string) => withSelection(pages => groups.addToGroup(key, pages))(),
    removeSelectionFromGroups: withSelection(groups.removePages)
  }
}
