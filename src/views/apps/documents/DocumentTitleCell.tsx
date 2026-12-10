import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentItem } from 'src/types/apps/documentTypes'
import { formatDocumentTypeLabel } from './documentTypePresentation'

/** Hojas de un lote ya asociadas a expedientes (solo si el lote está parcialmente clasificado). Las descartadas no cuentan. */
const resolvePartialAssignment = (row: DocumentItem) => {
  const assigned = Number(row.assignedPageCount ?? 0)
  const total = Number(row.pageCount ?? 0) - (row.discardedPages?.length ?? 0)

  return assigned > 0 && total > assigned ? { assigned, total } : null
}

/** Celda "Documento": título y, debajo, su tipo confirmado, el sugerido o el avance del lote. */
const DocumentTitleCell = ({ row }: { row: DocumentItem }) => {
  const partial = resolvePartialAssignment(row)

  return (
    <Box sx={{ overflow: 'hidden' }}>
      <Typography variant='body2' noWrap sx={{ fontWeight: 600, color: 'text.primary' }}>
        {row.title || row.originalName}
      </Typography>
      {row.clinicalDocumentType ? (
        <Typography variant='caption' noWrap sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'success.main' }}>
          <Icon icon='tabler:circle-check' fontSize={14} />
          {row.clinicalDocumentType.name}
        </Typography>
      ) : partial ? (
        <Typography variant='caption' noWrap sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'warning.main' }}>
          <Icon icon='tabler:progress' fontSize={14} />
          {`${partial.assigned} de ${partial.total} hojas asociadas`}
        </Typography>
      ) : (
        <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
          {row.documentType ? formatDocumentTypeLabel(row.documentType) : 'Sin clasificar'}
        </Typography>
      )}
    </Box>
  )
}

export default DocumentTitleCell
