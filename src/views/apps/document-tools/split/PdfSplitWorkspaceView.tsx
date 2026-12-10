import React from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Link from 'next/link'
import { getSignaturesOnPage } from 'src/components/signature/pageSignatures'
import Icon from 'src/@core/components/icon'
import { usePageGroupLookup } from './hooks/usePageGroupLookup'
import { usePdfPagePreview } from 'src/hooks/usePdfPagePreview'
import { useSplitSigning } from './hooks/useSplitSigning'
import { useSplitWorkspace } from './hooks/useSplitWorkspace'
import SplitCaseFilePicker from './SplitCaseFilePicker'
import SplitDocumentTypesPanel from './SplitDocumentTypesPanel'
import SplitPageGrid from './SplitPageGrid'
import SplitSelectionToolbar from './SplitSelectionToolbar'
import SplitWorkspaceDialogs from './SplitWorkspaceDialogs'

/** Área de trabajo para asociar las hojas de un PDF escaneado a los tipos de documento de un expediente. */
interface PdfSplitWorkspaceViewProps {
  documentId: number | null
  /** Expediente a preseleccionar (por ejemplo, recién generado desde el listado de Documentos). */
  initialCaseFileId?: number | null
}

const PdfSplitWorkspaceView = ({ documentId, initialCaseFileId = null }: PdfSplitWorkspaceViewProps) => {
  const workspace = useSplitWorkspace(documentId, initialCaseFileId)
  const { pdf, selection, groups, suggestion, typeNames, caseFile, save, discarded } = workspace
  const getPageGroup = usePageGroupLookup(groups.groups, groups.ownership, typeNames)
  const preview = usePdfPagePreview(pdf.pageCount)
  const splitSigning = useSplitSigning(workspace, preview)

  if (!documentId) return <Alert severity='error'>Documento inválido</Alert>

  return (
    <Grid container spacing={6}>
      <Grid size={12}>
        <Card>
          <CardHeader
            title='Separar hojas'
            subheader={workspace.document ? `${workspace.document.originalName} · ${pdf.pageCount || '…'} hojas` : 'Cargando documento...'}
            action={
              <Button component={Link} href='/documents' startIcon={<Icon icon='tabler:arrow-left' />}>
                Volver a documentos
              </Button>
            }
          />
        </Card>
      </Grid>

      <Grid size={{ xs: 12, md: 8 }}>
        <SplitSelectionToolbar
          selectedCount={selection.selected.length}
          selectedDiscardedCount={selection.selected.filter(discarded.isDiscarded).length}
          discardedCount={discarded.discardedPages.length}
          showDiscarded={discarded.showDiscarded}
          busy={discarded.saving}
          onRemoveFromGroups={workspace.removeSelectionFromGroups}
          onDiscard={workspace.discardSelection}
          onRestore={workspace.restoreSelection}
          onClear={selection.clearSelection}
          onToggleShowDiscarded={discarded.toggleShowDiscarded}
        />
        {pdf.error && <Alert severity='error' sx={{ mt: 4 }}>{pdf.error}</Alert>}
        {pdf.loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 20 }}>
            <CircularProgress />
          </Box>
        )}
        {pdf.pdf && (
          <SplitPageGrid
            pdf={pdf.pdf}
            pageCount={pdf.pageCount}
            selected={selection.selected}
            isSelected={selection.isSelected}
            isDiscarded={discarded.isDiscarded}
            isSigned={page => getSignaturesOnPage(workspace.document?.signatureInfo, page).length > 0}
            showDiscarded={discarded.showDiscarded}
            getPageGroup={getPageGroup}
            onToggle={selection.togglePage}
            onSelectPages={selection.selectPages}
            onPreview={preview.open}
            onDiscard={workspace.discardSelection}
            onRestore={page => void discarded.restorePages([page])}
          />
        )}
      </Grid>

      <Grid size={{ xs: 12, md: 4 }}>
        <SplitDocumentTypesPanel
          groups={groups.groups}
          types={workspace.typeOptions}
          caseFilePicker={<SplitCaseFilePicker value={caseFile.caseFile} onChange={caseFile.choose} />}
          caseFileId={caseFile.caseFile?.id ?? null}
          loadingCaseFile={caseFile.loading}
          selectedCount={selection.selected.length}
          unassignedCount={groups.unassignedCount}
          dirty={save.dirty}
          saving={save.saving || workspace.unassignedPrompt.busy}
          suggesting={suggestion.suggesting}
          onSuggest={suggestion.request}
          onAssignSelectionToType={workspace.createGroupFromSelection}
          onAddSelection={workspace.addSelectionToGroup}
          onSelectPages={selection.selectPages}
          onChangeTitle={(key, title) => groups.updateGroup(key, { title })}
          onDelete={groups.deleteGroup}
          onOneGroupPerPage={groups.createOneGroupPerUnassignedPage}
          onSave={workspace.unassignedPrompt.requestSave}
        />
      </Grid>

      <SplitWorkspaceDialogs workspace={workspace} preview={preview} splitSigning={splitSigning} getPageGroup={getPageGroup} />
    </Grid>
  )
}

export default PdfSplitWorkspaceView
