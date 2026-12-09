import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Tooltip from '@mui/material/Tooltip'
import Icon from 'src/@core/components/icon'
import { DocumentListScope } from 'src/types/apps/documentTypes'

interface DocumentScopeTabsProps {
  value: DocumentListScope
  onChange: (scope: DocumentListScope) => void
}

const SCOPES: { value: DocumentListScope; label: string; icon: string; hint: string }[] = [
  {
    value: 'inbox',
    label: 'Por clasificar',
    icon: 'tabler:inbox',
    hint: 'Documentos sin tipo ni expediente, y lotes con hojas todavía sin asociar'
  },
  {
    value: 'all',
    label: 'Todos',
    icon: 'tabler:files',
    hint: 'Todos los documentos, incluidos los que ya están en un expediente'
  }
]

/** Pestañas del listado: la bandeja por clasificar (por defecto) o todos los documentos. */
const DocumentScopeTabs = ({ value, onChange }: DocumentScopeTabsProps) => (
  <Box sx={{ px: 5, borderBottom: 1, borderColor: 'divider' }}>
    <Tabs value={value} onChange={(_, scope: DocumentListScope) => onChange(scope)} aria-label='Documentos a mostrar'>
      {SCOPES.map(scope => (
        <Tab
          key={scope.value}
          value={scope.value}
          iconPosition='start'
          icon={<Icon icon={scope.icon} fontSize={18} />}
          label={
            <Tooltip title={scope.hint}>
              <span>{scope.label}</span>
            </Tooltip>
          }
        />
      ))}
    </Tabs>
  </Box>
)

export default DocumentScopeTabs
