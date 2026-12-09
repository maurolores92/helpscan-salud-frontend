import React, { ReactNode, useMemo, useState } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import Icon from 'src/@core/components/icon'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'
import { CaseFileTypeOption } from './splitCaseFileMapping'
import SplitDocumentTypeItem, { SplitGroupHandlers } from './SplitDocumentTypeItem'
import SplitPanelFooter from './SplitPanelFooter'

/** A partir de esta cantidad de tipos se muestra el buscador. */
const SEARCH_THRESHOLD = 8

interface SplitDocumentTypesPanelProps extends Omit<SplitGroupHandlers, 'allGroups'> {
  groups: SplitGroup[]
  types: CaseFileTypeOption[]
  caseFilePicker: ReactNode
  caseFileId: number | null
  loadingCaseFile: boolean
  unassignedCount: number
  dirty: boolean
  saving: boolean
  suggesting: boolean
  onSuggest: () => void
  onAssignSelectionToType: (typeId: number | null) => void
  onOneGroupPerPage: () => void
  onSave: () => void
}

/** Panel derecho de "Separar hojas": tipos de documento del expediente como destino de las hojas. */
const SplitDocumentTypesPanel = ({ groups, types, ...props }: SplitDocumentTypesPanelProps) => {
  const [search, setSearch] = useState('')
  const handlers: SplitGroupHandlers = { ...props, allGroups: groups }
  const typeIds = new Set(types.map(type => type.id))
  const untyped = groups.filter(group => !group.clinicalDocumentTypeId || !typeIds.has(group.clinicalDocumentTypeId))
  const ready = Boolean(props.caseFileId) && !props.loadingCaseFile
  const visibleTypes = useMemo(() => {
    const term = search.trim().toLowerCase()

    return term ? types.filter(type => type.name.toLowerCase().includes(term)) : types
  }, [types, search])

  return (
    <Card sx={{ position: { md: 'sticky' }, top: { md: 72 } }}>
      <CardHeader
        title='Tipos de documento'
        subheader={
          props.selectedCount
            ? `${props.selectedCount} hojas seleccionadas: tocá el tipo al que pertenecen`
            : `Asociá hojas a cada tipo y guardá · ${props.unassignedCount} hojas sin asignar`
        }
      />
      <CardContent sx={{ pt: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {props.caseFilePicker}
        <Button
          fullWidth
          variant='outlined'
          disabled={!ready || props.suggesting || props.saving}
          onClick={props.onSuggest}
          startIcon={props.suggesting ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:sparkles' />}
        >
          {props.suggesting ? 'Leyendo encabezados de las hojas...' : 'Sugerir con IA'}
        </Button>
        {types.length > SEARCH_THRESHOLD && (
          <TextField
            size='small'
            placeholder='Buscar tipo de documento'
            value={search}
            onChange={e => setSearch(e.target.value)}
            slotProps={{
              input: { startAdornment: <InputAdornment position='start'><Icon icon='tabler:search' fontSize={18} /></InputAdornment> }
            }}
          />
        )}
      </CardContent>
      <Divider />
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: { md: '52vh' }, overflowY: 'auto' }}>
        {!props.caseFileId && (
          <Alert severity='info'>Elegí el expediente del paciente para ver los tipos de documento que pide.</Alert>
        )}
        {props.loadingCaseFile && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={24} />
          </Box>
        )}
        {ready && untyped.length > 0 && (
          <SplitDocumentTypeItem name='Sin tipo del expediente' groups={untyped} onAssignSelection={() => props.onAssignSelectionToType(null)} {...handlers} />
        )}
        {ready &&
          visibleTypes.map(type => (
            <SplitDocumentTypeItem
              key={type.id}
              name={type.name}
              isRequired={type.isRequired}
              loadedElsewhere={type.loadedElsewhere}
              groups={groups.filter(group => group.clinicalDocumentTypeId === type.id)}
              onAssignSelection={() => props.onAssignSelectionToType(type.id)}
              {...handlers}
            />
          ))}
        {ready && types.length > 0 && !visibleTypes.length && (
          <Box sx={{ color: 'text.secondary', typography: 'body2' }}>Ningún tipo coincide con la búsqueda.</Box>
        )}
      </CardContent>
      <Divider />
      <SplitPanelFooter
        caseFileId={props.caseFileId}
        canSave={ready}
        dirty={props.dirty}
        saving={props.saving}
        untypedCount={ready ? untyped.length : 0}
        unassignedCount={props.unassignedCount}
        onOneGroupPerPage={props.onOneGroupPerPage}
        onSave={props.onSave}
      />
    </Card>
  )
}

export default SplitDocumentTypesPanel
