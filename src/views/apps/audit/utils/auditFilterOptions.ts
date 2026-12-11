export interface SelectOption {
  value: string
  label: string
}

/** Módulos de la compañía (el backend expande cada uno a sus alias históricos). */
export const TENANT_MODULE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Todos los módulos' },
  { value: 'Patient', label: 'Pacientes' },
  { value: 'CaseFile', label: 'Expedientes' },
  { value: 'Document', label: 'Documentos' },
  { value: 'User', label: 'Usuarios' },
  { value: 'Role', label: 'Roles' },
  { value: 'Channel', label: 'Canales' },
  { value: 'Catalog', label: 'Tipos de documento y prestaciones' }
]

export const PLATFORM_MODULE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Todos los módulos' },
  { value: 'Company', label: 'Empresas' },
  { value: 'Plan', label: 'Planes y Cupos' },
  { value: 'Permission', label: 'Permisos' },
  { value: 'Notification', label: 'Notificaciones' }
]

const SHARED_ACTIONS: SelectOption[] = [
  { value: '', label: 'Todas las acciones' },
  { value: 'CREATE', label: 'Creación' },
  { value: 'UPDATE', label: 'Modificación' },
  { value: 'DELETE', label: 'Eliminación' },
  { value: 'STATUS_CHANGE', label: 'Cambio de estado' },
  { value: 'LOGIN', label: 'Inicio de sesión' },
  { value: 'LOGOUT', label: 'Cierre de sesión' }
]

export const TENANT_ACTION_OPTIONS: SelectOption[] = [
  ...SHARED_ACTIONS,
  { value: 'UPLOAD', label: 'Carga de PDF' },
  { value: 'ATTACH', label: 'Documento adjuntado' },
  { value: 'DETACH', label: 'Documento quitado' },
  { value: 'SIGN', label: 'Firma' },
  { value: 'READ', label: 'Consulta de ficha' },
  { value: 'DOWNLOAD', label: 'Descarga' },
  { value: 'PROCESS_DOCUMENT', label: 'Extracción IA' },
  { value: 'AI_QUERY', label: 'Consulta IA' }
]

export const PLATFORM_ACTION_OPTIONS: SelectOption[] = SHARED_ACTIONS
