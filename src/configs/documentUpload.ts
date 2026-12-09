const DEFAULT_DOCUMENT_UPLOAD_MAX_MB = 500

const parsedMaxMb = Number(process.env.NEXT_PUBLIC_DOCUMENT_UPLOAD_MAX_MB)

/**
 * Tamaño máximo por PDF subido desde el portal (MB). Debe coincidir con DOCUMENT_UPLOAD_MAX_MB del backend.
 * Es alto porque los lotes escaneados pueden traer cientos de hojas en un solo archivo.
 */
export const DOCUMENT_UPLOAD_MAX_MB =
  Number.isFinite(parsedMaxMb) && parsedMaxMb > 0 ? parsedMaxMb : DEFAULT_DOCUMENT_UPLOAD_MAX_MB

export const DOCUMENT_UPLOAD_MAX_BYTES = DOCUMENT_UPLOAD_MAX_MB * 1024 * 1024
