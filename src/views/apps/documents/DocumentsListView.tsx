import React, { useContext, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Collapse from '@mui/material/Collapse'
import DocumentDropzone from 'src/components/documents/DocumentDropzone'
import { PdfViewerTab } from 'src/components/documents/PdfViewerModal'
import DocumentFilterToolbar from './DocumentFilterToolbar'
import DocumentScopeTabs from './DocumentScopeTabs'
import DocumentBulkSelectionBar from './DocumentBulkSelectionBar'
import DocumentsListDialogs from './DocumentsListDialogs'
import AssignPatientDialog from './case-file-assignment/AssignPatientDialog'
import CaseFileAssignmentDialog from './case-file-assignment/CaseFileAssignmentDialog'
import DocumentCaseFileCreationDialog from './case-file-assignment/DocumentCaseFileCreationDialog'
import { useDocumentCaseFileWorkspace } from './case-file-assignment/hooks/useDocumentCaseFileWorkspace'
import DocumentsDataGrid from './DocumentsDataGrid'
import { buildDocumentsColumns } from './DocumentsListColumns'
import { useDocumentsManager } from './hooks/useDocumentsManager'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import EntityHistoryDrawer from 'src/components/audit/EntityHistoryDrawer'
import { DocumentItem } from 'src/types/apps/documentTypes'

export const DocumentsListView = () => {
  const m = useDocumentsManager()
  const { setPreviewDoc, setValidatingDoc, setDocToDelete, setSelectedRowIds } = m
  const [previewInitialTab, setPreviewInitialTab] = useState<PdfViewerTab>('pdf')
  const router = useRouter()
  const ability = useContext(AbilityContext)
  const canUpload = ability?.can('upload', 'documents') ?? false
  const canAssignCaseFile = ability?.can('update', 'case_files') ?? false
  const canCreateCaseFile = canUpload && (ability?.can('create', 'case_files') ?? false)
  const canViewHistory = ability?.can('read', 'audits') ?? false
  const [historyDoc, setHistoryDoc] = useState<DocumentItem | null>(null)
  const workspace = useDocumentCaseFileWorkspace({ rows: m.data, selectedRowIds: m.selectedRowIds, reload: m.loadData })
  const { accept: acceptSuggestions } = workspace.suggestions
  const { openForDocument: openAssignPatient } = workspace.assignPatient
  const { openForDocument: openCaseFileCreation } = workspace.caseFileCreation

  const columns = useMemo(
    () =>
      buildDocumentsColumns({
        onPreview: doc => {
          setPreviewInitialTab('pdf')
          setPreviewDoc(doc)
        },
        onValidate: doc => setValidatingDoc(doc),
        onDelete: doc => setDocToDelete(doc),
        onSplit: canUpload ? doc => router.push(`/documents/${doc.id}/split`) : undefined,
        onAssignPatient: canUpload ? openAssignPatient : undefined,
        onCreateCaseFile: canCreateCaseFile ? openCaseFileCreation : undefined,
        onShowHistory: canViewHistory ? setHistoryDoc : undefined
      }),
    [
      setPreviewDoc,
      setValidatingDoc,
      setDocToDelete,
      canUpload,
      canCreateCaseFile,
      canViewHistory,
      router,
      openAssignPatient,
      openCaseFileCreation
    ]
  )

  /** Al cambiar un filtro se descarta la selección, porque las filas visibles cambian. */
  const clearingSelection =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value)
      setSelectedRowIds([])
    }

  return (
    <Box>

      <Card>
        <CardHeader
          title='Bóveda de Documentos'
          subheader={
            m.scope === 'inbox'
              ? 'Documentos recibidos que todavía no están en un expediente. Al asociarlos a un expediente salen de esta bandeja.'
              : 'Historias clínicas, estudios e informes recibidos por carga manual, SFTP, correo, WhatsApp o Telegram'
          }
        />

        <DocumentScopeTabs value={m.scope} onChange={clearingSelection(m.setScope)} />

        <Collapse in={m.showUpload}>
          <Box sx={{ px: 4, pb: 4 }}>
            <DocumentDropzone onUpload={m.handleUpload} isUploading={m.uploading} />
          </Box>
        </Collapse>

        <DocumentFilterToolbar
          search={m.searchInput}
          onSearchChange={m.setSearchInput}
          documentType={m.documentType}
          onDocumentTypeChange={clearingSelection(m.setDocumentType)}
          facets={m.facets}
          dateFrom={m.dateFrom}
          onDateFromChange={clearingSelection(m.setDateFrom)}
          dateTo={m.dateTo}
          onDateToChange={clearingSelection(m.setDateTo)}
          source={m.source}
          onSourceChange={clearingSelection(m.setSource)}
          userId={m.userIdFilter}
          onUserIdChange={clearingSelection(m.setUserIdFilter)}
          uploaders={m.uploaders}
          onResetFilters={m.handleResetFilters}
          hasActiveFilters={m.hasActiveFilters}
          onToggleUpload={() => m.setShowUpload(prev => !prev)}
          showUpload={m.showUpload}
          onSyncFtp={m.handleSyncFtp}
          isSyncing={m.syncingFtp}
        />

        <DocumentBulkSelectionBar
          selectedCount={m.selectedRowIds.length}
          onClearSelection={() => setSelectedRowIds([])}
          onDeleteSelected={() => m.setIsBulkDeleteOpen(true)}
          onBuildBundle={() => router.push(`/documents/bundle?ids=${m.selectedRowIds.join(',')}`)}
          onAssignPatient={canUpload ? workspace.assignPatient.openDialog : undefined}
          suggestedCount={workspace.suggestedSelectedIds.length}
          onAcceptSuggestions={canUpload ? () => void acceptSuggestions(workspace.suggestedSelectedIds) : undefined}
          onAssignCaseFile={canAssignCaseFile ? workspace.caseFileDialog.openDialog : undefined}
        />

        <DocumentsDataGrid
          rows={m.data}
          total={m.total}
          columns={columns}
          loading={m.loading}
          page={m.page}
          pageSize={m.pageSize}
          onPaginationChange={(page, pageSize) => {
            m.setPage(page)
            m.setPageSize(pageSize)
            setSelectedRowIds([])
          }}
          selectedRowIds={m.selectedRowIds}
          onSelectionChange={setSelectedRowIds}
        />
      </Card>

      <DocumentsListDialogs manager={m} previewInitialTab={previewInitialTab} />

      <CaseFileAssignmentDialog
        open={workspace.caseFileDialog.open}
        selectedCount={m.selectedRowIds.length}
        panel={workspace.caseFile}
        onClose={workspace.caseFileDialog.close}
      />

      <DocumentCaseFileCreationDialog creation={workspace.caseFileCreation} />

      <EntityHistoryDrawer
        open={Boolean(historyDoc)}
        subject='documents'
        entityId={historyDoc?.id ?? null}
        title='Historial del documento'
        subtitle={historyDoc?.title || historyDoc?.originalName}
        onClose={() => setHistoryDoc(null)}
      />

      <AssignPatientDialog
        open={workspace.assignPatient.open}
        documentCount={workspace.assignPatient.documentCount}
        initialPatient={workspace.assignPatient.initialPatient}
        detectedPatient={workspace.assignPatient.detectedPatient}
        submitting={workspace.assignPatient.submitting}
        onClose={workspace.assignPatient.close}
        onSubmit={workspace.assignPatient.submit}
      />
    </Box>
  )
}

export default DocumentsListView
