import React, { ChangeEvent } from 'react'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton, { IconButtonProps } from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import toast from 'react-hot-toast'
import Icon from 'src/@core/components/icon'
import { DOCUMENT_UPLOAD_MAX_BYTES, DOCUMENT_UPLOAD_MAX_MB } from 'src/configs/documentUpload'

interface PdfFilePickerIconButtonProps extends Pick<IconButtonProps, 'size' | 'color' | 'disabled' | 'sx'> {
  /** Texto del tooltip (también se usa como etiqueta accesible). */
  tooltip: string
  multiple?: boolean
  loading?: boolean
  onFilesSelected: (files: File[]) => void
}

/**
 * Ícono que abre el selector de archivos del sistema para elegir PDFs (máx. DOCUMENT_UPLOAD_MAX_MB c/u).
 * Los archivos se devuelven en el orden elegido; los inválidos se descartan.
 */
const PdfFilePickerIconButton = ({
  tooltip,
  multiple = false,
  loading = false,
  onFilesSelected,
  disabled,
  size = 'small',
  ...buttonProps
}: PdfFilePickerIconButtonProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const pdfFiles = Array.from(event.target.files ?? []).filter(file => file.name.toLowerCase().endsWith('.pdf'))
    const files = pdfFiles.filter(file => file.size <= DOCUMENT_UPLOAD_MAX_BYTES)
    const oversizedCount = pdfFiles.length - files.length
    if (oversizedCount) toast.error(`${oversizedCount} archivo(s) superan el tamaño máximo de ${DOCUMENT_UPLOAD_MAX_MB} MB`)
    event.target.value = ''
    if (files.length) onFilesSelected(files)
  }

  return (
    <Tooltip title={tooltip}>
      <span>
        <IconButton component='label' size={size} aria-label={tooltip} disabled={disabled || loading} {...buttonProps}>
          {loading ? <CircularProgress size={18} color='inherit' /> : <Icon icon='tabler:upload' fontSize={19} />}
          <input hidden type='file' accept='application/pdf,.pdf' multiple={multiple} onChange={handleChange} />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default PdfFilePickerIconButton
