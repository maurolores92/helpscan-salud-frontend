import React, { useContext, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Tooltip from '@mui/material/Tooltip'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { ConfirmActionDialog } from 'src/components/common/ConfirmActionDialog'
import PdfViewerModal from 'src/components/documents/PdfViewerModal'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { CaseFileChecklistItem, CaseFileDetail } from 'src/types/apps/caseFileTypes'
import { useAttachedDocumentViewer } from '../hooks/useAttachedDocumentViewer'
import { useAttachmentSigning } from '../hooks/useAttachmentSigning'
import { useCaseFileAttachments } from '../hooks/useCaseFileAttachments'
import { useCaseFileDetail } from '../hooks/useCaseFileDetail'
import { useCaseFileGeneration } from '../hooks/useCaseFileGeneration'
import CaseFileCompletionBanner from './CaseFileCompletionBanner'
import CaseFileSummaryCard from './CaseFileSummaryCard'
import ChecklistRequirementRow from './ChecklistRequirementRow'
import AttachmentSignDialog from './AttachmentSignDialog'
import ChecklistTableHeader from './ChecklistTableHeader'
import LinkDocumentDialog from './LinkDocumentDialog'

interface CaseFileChecklistPanelProps {
  caseFile: CaseFileDetail
  reload: () => Promise<void>
}

/** Checklist del expediente con carga de documentos, visor y confirmación al quitar. */
const CaseFileChecklistPanel = ({ caseFile, reload }: CaseFileChecklistPanelProps) => {
  const ability = useContext(AbilityContext)
  const canEdit = ability.can('update', 'case_files')
  const canSign = ability.can('sign', 'documents')
  const attachmentSigning = useAttachmentSigning(reload)
  const attachments = useCaseFileAttachments(caseFile.id, caseFile.progress.isComplete, reload)
  const viewer = useAttachedDocumentViewer()
  const generation = useCaseFileGeneration(caseFile.id, reload)
  const [linkTarget, setLinkTarget] = useState<CaseFileChecklistItem | null>(null)

  return (
    <>
      <CaseFileCompletionBanner caseFile={caseFile} canGenerate={canEdit} onGenerate={generation.request} />
      <Card>
        <CardHeader title='Documentación requerida' subheader='En el orden en que se entrega a la obra social' />
        <Box>
          <ChecklistTableHeader />
          {caseFile.checklist.map(item => (
            <ChecklistRequirementRow
              key={item.requirementId}
              item={item}
              canEdit={canEdit}
              canSign={canSign}
              busy={attachments.busyRequirementId === item.requirementId}
              onUpload={attachments.uploadAndAttach}
              onLinkExisting={setLinkTarget}
              onView={viewer.open}
              onRemove={(attachment, requirement) =>
                attachments.requestDetach({ attachment, requirementName: requirement.documentTypeName })
              }
              onSign={attachmentSigning.open}
            />
          ))}
        </Box>
      </Card>

      <LinkDocumentDialog
        open={Boolean(linkTarget)}
        patientId={caseFile.patientId}
        requirementName={linkTarget?.documentTypeName ?? ''}
        onClose={() => setLinkTarget(null)}
        onSelect={documentId => {
          if (linkTarget) attachments.linkExisting(linkTarget.requirementId, documentId)
          setLinkTarget(null)
        }}
      />
      <PdfViewerModal open={Boolean(viewer.document)} document={viewer.document} onClose={viewer.close} />
      <AttachmentSignDialog state={attachmentSigning} />
      <ConfirmActionDialog
        open={generation.confirmOpen}
        title='¿Generar los documentos del expediente?'
        content='Se creará un PDF por cada tipo de documento con las hojas asociadas. Los PDFs originales se conservan.'
        confirmText='Generar documentos'
        cancelText='Cancelar'
        icon='tabler:files'
        loading={generation.generating}
        onConfirm={generation.confirm}
        onCancel={generation.cancel}
      />
      <ConfirmActionDialog
        open={Boolean(attachments.pendingDetach)}
        title='¿Quitar documento del expediente?'
        content={`Se quitará de "${attachments.pendingDetach?.requirementName ?? ''}". El archivo se conserva en Documentos.`}
        confirmText='Sí, quitar'
        cancelText='Cancelar'
        color='error'
        icon='tabler:unlink'
        loading={attachments.detaching}
        onConfirm={attachments.confirmDetach}
        onCancel={attachments.cancelDetach}
      />
    </>
  )
}

const CaseFileDetailView = ({ caseFileId }: { caseFileId: number | null }) => {
  const { detail, loading, error, reload } = useCaseFileDetail(caseFileId)

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 20 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!detail) return <Alert severity='error'>{error ?? 'Expediente no encontrado'}</Alert>

  return (
    <Grid container spacing={6}>
      <Grid size={12} sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Button component={Link} href='/case-files' variant='text' startIcon={<Icon icon='tabler:arrow-left' />}>
          Volver a expedientes
        </Button>
        <Tooltip title={detail.pendingSelectionCount ? 'Primero generá los documentos de las hojas asociadas' : ''}>
          <span>
            <Button
              component={Link}
              href={`/documents/bundle?caseFileId=${detail.id}`}
              variant='contained'
              disabled={detail.pendingSelectionCount > 0}
              startIcon={<Icon icon='tabler:file-download' />}
            >
              Armar entrega
            </Button>
          </span>
        </Tooltip>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <CaseFileSummaryCard caseFile={detail} />
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <CaseFileChecklistPanel caseFile={detail} reload={reload} />
      </Grid>
    </Grid>
  )
}

export default CaseFileDetailView
