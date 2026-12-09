# HelpScan Salud — Frontend

Portal web de **HelpScan Salud**, la variante de HelpScan para digitalizar documentación médica, clasificar
hojas escaneadas y armar expedientes de prestaciones (ej: IOMA). Plataforma SaaS multitenant.

## 🚀 Tecnologías

- **Framework:** Next.js 16 (Pages Router) con React 19 y React Compiler
- **UI:** Material UI 9 (colores siempre desde la paleta del theme)
- **Permisos:** CASL (`@casl/ability`, `@casl/react`) con aislamiento por empresa
- **Estado:** Redux Toolkit (thunks con `apiConnector`)
- **Formularios:** `react-hook-form` + `yup`
- **Tiempo real:** `socket.io-client` para notificaciones

---

## 🏛️ Páginas

| Ruta | Descripción |
| :--- | :--- |
| `/dashboards` | Métricas de la empresa y cupo de hojas del mes. |
| `/patients` | Pacientes. |
| `/case-files` | Expedientes de prestación con checklist de documentos. |
| `/benefit-types` | Tipos de prestación y documentos requeridos. |
| `/document-types` | Tipos de documento clínico. |
| `/documents` | Documentos escaneados: pestañas **Por clasificar** / **Todos**, carga, separar y asociar hojas. |
| `/printers-ftp`, `/emails`, `/whatsapp`, `/telegram`, `/channels` | Ingreso de PDFs por impresoras FTP y canales. |
| `/companies`, `/plans`, `/demos`, `/permissions`, `/security` | Administración de plataforma (superadmin). |
| `/user`, `/roles`, `/company-profile`, `/audit`, `/notifications` | Administración de la empresa. |

Las páginas de `src/pages/` son *thin wrappers* (ACL + vista); la UI vive en `src/views/` y los componentes
reutilizables en `src/components/` (catálogo en `.claude/rules/components-catalog.md`).

---

## ⚙️ Variables de entorno

Se leen en tiempo de **build** (`NEXT_PUBLIC_*`): cambiar una requiere volver a compilar.

```env
NEXT_PUBLIC_API_URL=http://localhost:5002/api
NEXT_PUBLIC_WS_URL=http://localhost:5002
NEXT_PUBLIC_DOCUMENT_UPLOAD_MAX_MB=500
```

---

## 📦 Comandos

```bash
pnpm install
pnpm dev       # desarrollo
pnpm build     # producción
pnpm lint
```
