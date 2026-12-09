import React from 'react'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import SyncFtpButton from 'src/components/documents/SyncFtpButton'
import InboxUserFilterSelect from 'src/components/channels/InboxUserFilterSelect'
import { useAuth } from 'src/hooks/useAuth'
import { DocumentFacet } from 'src/types/apps/documentTypes'
import { ChannelUserRef } from 'src/types/apps/channelTypes'
import DocumentTypeFilterButtons from './DocumentTypeFilterButtons'

interface DocumentFilterToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  documentType: string
  onDocumentTypeChange: (value: string) => void
  facets: DocumentFacet[]
  dateFrom: string
  onDateFromChange: (value: string) => void
  dateTo: string
  onDateToChange: (value: string) => void
  source: string
  onSourceChange: (value: string) => void
  userId: number | ''
  onUserIdChange: (value: number | '') => void
  uploaders: ChannelUserRef[]
  onResetFilters: () => void
  hasActiveFilters: boolean
  onToggleUpload: () => void
  showUpload: boolean
  onSyncFtp: () => Promise<void> | void
  isSyncing: boolean
}

const filterCellSx = { flex: { xs: '1 1 100%', sm: '1 1 45%', md: '1 1 0' }, minWidth: { md: 140 } }

export const DocumentFilterToolbar: React.FC<DocumentFilterToolbarProps> = props => {
  const { user } = useAuth()
  const enabledModules =
    user?.company && typeof user.company === 'object' && Array.isArray(user.company.enabledModules)
      ? user.company.enabledModules
      : null
  const hasSftpModule = !enabledModules || enabledModules.includes('sftp')

  return (
    <Box sx={{ p: 4, borderTop: 1, borderColor: 'divider' }}>
      <DocumentTypeFilterButtons
        documentType={props.documentType}
        onDocumentTypeChange={props.onDocumentTypeChange}
        facets={props.facets}
      />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 3, mb: 3 }}>
        <TextField
          size='small'
          placeholder='Buscar por título, resumen, etiquetas o texto del documento...'
          value={props.search}
          onChange={e => props.onSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <Icon icon='tabler:search' fontSize={18} />
                </InputAdornment>
              ),
              endAdornment: props.search ? (
                <InputAdornment position='end'>
                  <IconButton size='small' aria-label='Limpiar búsqueda' onClick={() => props.onSearchChange('')}>
                    <Icon icon='tabler:x' fontSize={16} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }
          }}
          sx={{ flex: 1, minWidth: 280 }}
        />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          {hasSftpModule && <SyncFtpButton onSync={props.onSyncFtp} loading={props.isSyncing} />}
          <Button
            variant={props.showUpload ? 'outlined' : 'contained'}
            color='primary'
            onClick={props.onToggleUpload}
            startIcon={<Icon icon={props.showUpload ? 'tabler:chevron-up' : 'tabler:upload'} />}
          >
            {props.showUpload ? 'Ocultar Carga' : 'Subir PDF'}
          </Button>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: { xs: 'wrap', md: 'nowrap' }, gap: 2, alignItems: 'center' }}>
        <Box sx={filterCellSx}>
          <TextField select fullWidth size='small' label='Origen' value={props.source} onChange={e => props.onSourceChange(e.target.value)}>
            <MenuItem value=''>Todos los orígenes</MenuItem>
            <MenuItem value='APP_UPLOAD'>Subida Web</MenuItem>
            <MenuItem value='FTP'>SFTP / Bandeja</MenuItem>
            <MenuItem value='EMAIL'>Correo Electrónico</MenuItem>
            <MenuItem value='WHATSAPP'>WhatsApp Business</MenuItem>
            <MenuItem value='TELEGRAM'>Telegram Bot</MenuItem>
          </TextField>
        </Box>

        <Box sx={filterCellSx}>
          <InboxUserFilterSelect
            fullWidth
            adminOnly={false}
            label='Usuario'
            usersList={props.uploaders}
            value={props.userId}
            onChange={val => props.onUserIdChange(val)}
          />
        </Box>

        <Box sx={filterCellSx}>
          <TextField
            fullWidth
            size='small'
            type='date'
            label='Fecha Desde'
            value={props.dateFrom}
            onChange={e => props.onDateFromChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>

        <Box sx={filterCellSx}>
          <TextField
            fullWidth
            size='small'
            type='date'
            label='Fecha Hasta'
            value={props.dateTo}
            onChange={e => props.onDateToChange(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Box>

        {props.hasActiveFilters && (
          <Tooltip title='Limpiar todos los filtros'>
            <IconButton
              color='secondary'
              aria-label='Limpiar todos los filtros'
              onClick={props.onResetFilters}
              size='small'
              sx={{ flexShrink: 0, border: 1, borderColor: 'divider', borderRadius: 1, width: 38, height: 38 }}
            >
              <Icon icon='tabler:filter-off' fontSize={19} />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    </Box>
  )
}

export default DocumentFilterToolbar
