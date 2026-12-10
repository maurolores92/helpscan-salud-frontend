---
paths:
  - "src/**/*.tsx"
---

# Catálogo de Componentes Disponibles

| Componente | Ruta | Props | Descripción |
| :--- | :--- | :--- | :--- |
| **StatusChip** | `src/components/common/StatusChip.tsx` | `status`, `customLabel`, `size`, `sx` | Badge universal para estados de documentos (`PENDING`, `PROCESSED`, etc.), compañías (`ACTIVE`, `SUSPENDED`) y orígenes (`APP_UPLOAD`, `FTP`). |
| **QuotaProgressBar** | `src/components/common/QuotaProgressBar.tsx` | `current`, `max`, `label`, `showPercentage`, `dense` | Barra de progreso visual con umbrales de alerta y tooltip para el cupo de usuarios de un tenant (`activeUsers / maxUsers`). |
| **QuotaMetricBox** | `src/components/common/QuotaMetricBox.tsx` | `icon`, `title`, `aside`, `children` | Recuadro de una métrica de consumo del plan (ícono, título, detalle a la derecha y su barra). Usado en la tarjeta de consumo del plan (hojas del mes, disco, usuarios). |
| **ConfirmActionDialog** | `src/components/common/ConfirmActionDialog.tsx` | `open`, `title`, `content`, `confirmText`, `cancelText`, `color`, `icon`, `loading`, `onConfirm`, `onCancel` | Diálogo modal estandarizado para confirmación de acciones destructivas o críticas con estado de carga. |
| **DocumentDropzone** | `src/components/documents/DocumentDropzone.tsx` | `onUpload`, `isUploading`, `maxSizeMb`, `disabled` | Zona Drag & Drop para carga de archivos PDF con validación de tamaño máx (configurable, 500 MB por defecto) y tipo MIME. |
| **SyncFtpButton** | `src/components/documents/SyncFtpButton.tsx` | `onSync`, `loading`, `disabled`, `variant`, `size` | Botón interactivo con animación de carga para escanear y sincronizar PDFs del servidor FTP corporativo. |
| **PdfViewerModal** | `src/components/documents/PdfViewerModal.tsx` | `open`, `document`, `initialTab`, `onClose`, `onReprocess`, `reprocessing` | Modal de previsualización de PDF vía Blob URL, con pestañas PDF / datos extraídos / texto OCR y descarga. |
| AssignRoleModal | `src/components/permissions/AssignRoleModal.tsx` | `open`, `onClose`, `permission`, `roles`, `loadingRoles`, `isUpdating`, `onSubmit` | Modal interactivo para asignar roles a un permiso específico con validación y estados de carga. |
| PermissionsDataGrid | `src/components/permissions/PermissionsDataGrid.tsx` | `data`, `value`, `handleFilter`, `onEditPermission` | DataGrid especializado para listar permisos e incorporar el buscador (TableHeader). |
| RoleCardItem | `src/components/roles/RoleCardItem.tsx` | `role`, `onEdit` | Tarjeta atómica que muestra el conteo de usuarios y acciones para un rol. |
| RoleEditModal | `src/components/roles/RoleEditModal.tsx` | `open`, `onClose`, `role`, `permissionsList`, `isSaving`, `onSubmit` | Formulario en Modal para creación y edición de roles, incluyendo la tabla de selección de permisos asociados. |
| UserRolesTable | `src/components/users/UserRolesTable.tsx` | `data`, `value`, `plan`, `handleFilter`, `handlePlanChange` | Tabla DataGrid para listar usuarios con sus roles formateados visualmente y filtros asociados. |
| **FormFieldGrid** | `src/components/common/FormFieldGrid.tsx` | `fields`, `control`, `errors`, `disabled` | Grilla de campos MUI controlados por react-hook-form a partir de una configuración declarativa (texto, fecha, select, multilínea). Usado en el formulario de Pacientes. |
| **FormDialogShell** | `src/components/common/FormDialogShell.tsx` | `open`, `title`, `formId`, `submitLabel`, `submitting`, `loading`, `maxWidth`, `onClose`, `onSubmit`, `children` | Marco estándar de diálogos de alta/edición (título, cierre, `<form>` y acciones Cancelar / Guardar con spinner). Usado en tipos de documento, tipos de prestación y expedientes. |
| **ActiveStatusChip** | `src/components/common/ActiveStatusChip.tsx` | `isActive` | Chip "Activo / Inactivo" para registros de catálogo y pacientes. |
| **RowActionButtons** | `src/components/common/RowActionButtons.tsx` | `onEdit`, `onDelete`, `editLabel`, `deleteLabel` | Acciones estándar editar / eliminar de una fila de DataGrid (omitir el handler oculta la acción). |
| **PdfFilePickerIconButton** | `src/components/documents/PdfFilePickerIconButton.tsx` | `tooltip`, `onFilesSelected`, `multiple`, `loading`, `size`, `color`, `disabled` | Ícono con tooltip que abre el selector de archivos para elegir PDFs (≤ DOCUMENT_UPLOAD_MAX_MB, 500 MB por defecto), devolviéndolos en el orden elegido. Usado en el checklist de expedientes. |
| **PdfPageThumbnail** | `src/components/documents/PdfPageThumbnail.tsx` | `pdf`, `pageNumber`, `width` | Miniatura de una página de PDF renderizada con pdf.js de forma diferida (solo al entrar en pantalla). Usada al separar hojas. |
| **PdfPageCanvas** | `src/components/documents/PdfPageCanvas.tsx` | `pdf`, `pageNumber`, `width` | Hoja de un PDF abierto con pdf.js dibujada en alta resolución (respeta la densidad de píxeles). Para vistas ampliadas; en grillas usar `PdfPageThumbnail`. Usada en la vista ampliada de "Separar hojas". |
| **PatientAutocomplete** | `src/components/patients/PatientAutocomplete.tsx` | `open`, `value`, `onChange(id, patient)`, `error`, `required`, `label`, `knownPatient` | Selector de paciente activo con búsqueda diferida (apellido, DNI o N° HC). Usado en expedientes y en el listado de Documentos (asignar paciente / panel del expediente). |
| **PatientPickerWithCreate** | `src/components/patients/PatientPickerWithCreate.tsx` | `open`, `value`, `onChange(patient)`, `error`, `detectedPatient` | Selector de paciente con botón "Nuevo paciente" (precarga los datos leídos del documento). Usado en "Asociar a paciente" y "Generar expediente". |
