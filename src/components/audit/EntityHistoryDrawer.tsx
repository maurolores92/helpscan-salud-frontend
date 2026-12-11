import React from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { AuditHistorySubject } from 'src/types/apps/auditTypes'
import EntityHistoryFilters from './EntityHistoryFilters'
import EntityHistoryTimeline from './EntityHistoryTimeline'
import { useEntityHistory } from './hooks/useEntityHistory'

/** Filtro equivalente en la página de Auditoría, para "Ver en auditoría". */
const AUDIT_PAGE_FILTER: Record<AuditHistorySubject, string> = {
  patients: 'patientId',
  'case-files': 'caseFileId',
  documents: 'documentId'
}

export interface EntityHistoryDrawerProps {
  open: boolean
  subject: AuditHistorySubject
  entityId: number | null
  title: string
  subtitle?: string
  /** Nombre a mostrar en el filtro de la página de Auditoría (p. ej. el del paciente). */
  entityLabel?: string
  onClose: () => void
}

const buildAuditPageHref = (subject: AuditHistorySubject, entityId: number, entityLabel?: string) => {
  const params = new URLSearchParams({ [AUDIT_PAGE_FILTER[subject]]: String(entityId) })
  if (entityLabel) params.set('label', entityLabel)

  return `/audit?${params.toString()}`
}

/** Panel lateral con el historial (quién hizo qué y cuándo) de un paciente, expediente o documento. */
const EntityHistoryDrawer = ({ open, subject, entityId, title, subtitle, entityLabel, onClose }: EntityHistoryDrawerProps) => {
  const history = useEntityHistory({ subject, entityId, enabled: open })
  const isEmpty = !history.loading && !history.error && history.entries.length === 0
  const entries = history.refreshing ? [] : history.entries

  return (
    <Drawer anchor='right' open={open} onClose={onClose} slotProps={{ paper: { sx: { width: { xs: '100%', sm: 520 } } } }}>
      <Box sx={{ p: 5, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant='h5' sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Icon icon='tabler:history' />
            {title}
          </Typography>
          {subtitle && (
            <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <IconButton aria-label='Cerrar historial' onClick={onClose}>
          <Icon icon='tabler:x' />
        </IconButton>
      </Box>

      <Box sx={{ px: 5, pb: 4 }}>
        <EntityHistoryFilters
          action={history.action}
          onActionChange={history.setAction}
          includeReads={history.includeReads}
          onIncludeReadsChange={history.setIncludeReads}
        />
      </Box>
      <Divider />

      <Box sx={{ p: 5, flex: 1, overflowY: 'auto' }}>
        {history.error && <Alert severity='error'>{history.error}</Alert>}
        {isEmpty && (
          <Typography variant='body2' sx={{ color: 'text.secondary', textAlign: 'center', py: 8 }}>
            Todavía no hay movimientos registrados.
          </Typography>
        )}
        <EntityHistoryTimeline entries={entries} />
        {history.loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}
        {history.hasMore && !history.loading && (
          <Button fullWidth variant='outlined' onClick={() => void history.loadMore()}>
            Cargar más ({history.total - history.entries.length} restantes)
          </Button>
        )}
      </Box>

      {entityId !== null && (
        <Box sx={{ p: 4, borderTop: theme => `1px solid ${theme.palette.divider}` }}>
          <Button
            fullWidth
            component={Link}
            href={buildAuditPageHref(subject, entityId, entityLabel)}
            startIcon={<Icon icon='tabler:external-link' />}
          >
            Ver en Auditoría con más filtros
          </Button>
        </Box>
      )}
    </Drawer>
  )
}

export default EntityHistoryDrawer
