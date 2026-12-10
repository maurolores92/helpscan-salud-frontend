import React from 'react'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import type { PageGroupInfo } from './hooks/usePageGroupLookup'
import type { PdfPagePreviewState } from 'src/hooks/usePdfPagePreview'
import type { SplitSigning } from './hooks/useSplitSigning'
import type { SplitWorkspace } from './hooks/useSplitWorkspace'
import { formatPageRanges } from './splitGroupOperations'
import SplitPagePreviewDialog from './SplitPagePreviewDialog'
import SplitUnassignedPagesDialog from './SplitUnassignedPagesDialog'

interface SplitWorkspaceDialogsProps {
  workspace: SplitWorkspace
  preview: PdfPagePreviewState
  splitSigning: SplitSigning
  getPageGroup: (page: number) => PageGroupInfo
}

const describeDiscard = (pages: number[]) =>
  `${pages.length === 1 ? 'La hoja' : `Las ${pages.length} hojas`} (${formatPageRanges(pages)}) no se asociarán a ningún expediente. ` +
  'El PDF original no se modifica y podés restaurarlas cuando quieras.'

/** Diálogos del área de trabajo: sugerencia de IA, descarte de hojas, hojas sin asignar al guardar y hoja ampliada. */
const SplitWorkspaceDialogs = ({ workspace, preview, splitSigning, getPageGroup }: SplitWorkspaceDialogsProps) => {
  const { pdf, suggestion, discarded, selection } = workspace
  const pending = discarded.pending ?? []

  return (
    <>
      <ConfirmActionDialog
        open={suggestion.confirmOpen}
        title='¿Reemplazar los grupos actuales?'
        content='La sugerencia de la IA reemplaza los grupos que armaste. Después podés corregirla antes de guardar.'
        confirmText='Sugerir con IA'
        icon='tabler:sparkles'
        onConfirm={suggestion.confirm}
        onCancel={suggestion.cancel}
      />

      <ConfirmActionDialog
        open={pending.length > 0}
        title={pending.length === 1 ? '¿Descartar la hoja?' : `¿Descartar ${pending.length} hojas?`}
        content={pending.length ? describeDiscard(pending) : ''}
        confirmText='Descartar'
        color='error'
        icon='tabler:trash'
        loading={discarded.saving}
        onConfirm={workspace.confirmDiscard}
        onCancel={discarded.cancelDiscard}
      />

      <SplitUnassignedPagesDialog pdf={pdf.pdf} state={workspace.unassignedPrompt} onPreview={preview.open} />

      {pdf.pdf && (
        <SplitPagePreviewDialog
          pdf={pdf.pdf}
          pageCount={pdf.pageCount}
          preview={preview}
          splitSigning={splitSigning}
          getPageGroup={getPageGroup}
          isSelected={selection.isSelected}
          isDiscarded={discarded.isDiscarded}
          onToggleSelect={page => selection.togglePage(page, false)}
          onDiscard={page => discarded.requestDiscard([page])}
          onRestore={page => void discarded.restorePages([page])}
        />
      )}
    </>
  )
}

export default SplitWorkspaceDialogs
