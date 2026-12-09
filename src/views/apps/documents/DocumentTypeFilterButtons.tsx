import React, { useMemo } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { DocumentFacet } from 'src/types/apps/documentTypes'
import { formatDocumentTypeLabel, resolveDocumentTypeIcon } from './documentTypePresentation'

interface DocumentTypeFilterButtonsProps {
  documentType: string
  onDocumentTypeChange: (value: string) => void
  facets: DocumentFacet[]
}

const DocumentTypeFilterButtons: React.FC<DocumentTypeFilterButtonsProps> = ({
  documentType,
  onDocumentTypeChange,
  facets
}) => {
  const availableTypes = useMemo(
    () => (facets || []).filter(f => Boolean(f.value) && Number(f.count) > 0),
    [facets]
  )
  const totalCount = useMemo(() => availableTypes.reduce((sum, f) => sum + Number(f.count), 0), [availableTypes])

  if (availableTypes.length === 0) return null

  return (
    <Box sx={{ mb: 3.5 }}>
      <Typography
        variant='caption'
        sx={{
          display: 'block',
          fontWeight: 700,
          color: 'text.secondary',
          textTransform: 'uppercase',
          letterSpacing: 0.6,
          mb: 1.5
        }}
      >
        Tipos de Documentos:
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        <Button
          size='small'
          variant={!documentType ? 'contained' : 'outlined'}
          color={!documentType ? 'primary' : 'secondary'}
          onClick={() => onDocumentTypeChange('')}
          startIcon={<Icon icon='tabler:layout-grid' fontSize={16} />}
        >
          Todos ({totalCount})
        </Button>

        {availableTypes.map(facet => {
          const isSelected = documentType?.toLowerCase() === facet.value.toLowerCase()
          const icon = resolveDocumentTypeIcon(facet.value)

          return (
            <Button
              key={facet.value}
              size='small'
              variant={isSelected ? 'contained' : 'outlined'}
              color={isSelected ? 'primary' : 'secondary'}
              onClick={() => onDocumentTypeChange(isSelected ? '' : facet.value)}
              startIcon={<Icon icon={icon} fontSize={16} />}
            >
              {formatDocumentTypeLabel(facet.value)} ({facet.count})
            </Button>
          )
        })}
      </Box>
    </Box>
  )
}

export default DocumentTypeFilterButtons
