import React from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import ConfirmActionDialog from 'src/components/common/ConfirmActionDialog'
import { useSplitWorkspace } from './hooks/useSplitWorkspace'
import SplitCaseFilePicker from './SplitCaseFilePicker'
import SplitDocumentTypesPanel from './SplitDocumentTypesPanel'
import { resolveGroupColor, resolveGroupLabel } from './splitGroupPalette'
import SplitPageTile from './SplitPageTile'
import SplitSelectionToolbar from './SplitSelectionToolbar'

/** Área de trabajo para asociar las hojas de un PDF escaneado a los tipos de documento de un expediente. */
interface PdfSplitWorkspaceViewProps {
  documentId: number | null
  /** Expediente a preseleccionar (por ejemplo, recién generado desde el listado de Documentos). */
  initialCaseFileId?: number | null
}

const PdfSplitWorkspaceView = ({ documentId, initialCaseFileId = null }: PdfSplitWorkspaceViewProps) => {
  const theme = useTheme()
  const workspace = useSplitWorkspace(documentId, initialCaseFileId)
  const { pdf, selection, groups, suggestion } = workspace

  const { typeNames, caseFile, save } = workspace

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
          onRemoveFromGroups={workspace.removeSelectionFromGroups}
          onClear={selection.clearSelection}
        />
        {pdf.error && <Alert severity='error' sx={{ mt: 4 }}>{pdf.error}</Alert>}
        {pdf.loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 20 }}>
            <CircularProgress />
          </Box>
        )}
        {pdf.pdf && (
          <Box sx={{ mt: 4, display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(146px, 1fr))' }}>
            {Array.from({ length: pdf.pageCount }, (_, index) => index + 1).map(page => {
              const owner = groups.ownership.get(page)
              const ownerIndex = owner ? groups.groups.findIndex(group => group.key === owner.key) : -1

              return (
                <SplitPageTile
                  key={page}
                  pdf={pdf.pdf!}
                  pageNumber={page}
                  selected={selection.isSelected(page)}
                  groupColor={owner ? resolveGroupColor(theme, groups.groups, owner.key) : null}
                  groupLabel={owner ? resolveGroupLabel(owner, ownerIndex, typeNames) : null}
                  onToggle={selection.togglePage}
                />
              )
            })}
          </Box>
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
          saving={save.saving}
          suggesting={suggestion.suggesting}
          onSuggest={suggestion.request}
          onAssignSelectionToType={workspace.createGroupFromSelection}
          onAddSelection={workspace.addSelectionToGroup}
          onSelectPages={selection.selectPages}
          onChangeTitle={(key, title) => groups.updateGroup(key, { title })}
          onDelete={groups.deleteGroup}
          onOneGroupPerPage={groups.createOneGroupPerUnassignedPage}
          onSave={save.save}
        />
      </Grid>

      <ConfirmActionDialog
        open={suggestion.confirmOpen}
        title='¿Reemplazar los grupos actuales?'
        content='La sugerencia de la IA reemplaza los grupos que armaste. Después podés corregirla antes de guardar.'
        confirmText='Sugerir con IA'
        icon='tabler:sparkles'
        onConfirm={suggestion.confirm}
        onCancel={suggestion.cancel}
      />

    </Grid>
  )
}

export default PdfSplitWorkspaceView
