import React from 'react'
import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { GridColDef } from '@mui/x-data-grid'
import ActiveStatusChip from 'src/components/common/ActiveStatusChip'
import RowActionButtons from 'src/components/common/RowActionButtons'
import { BenefitType, OUTPUT_MODE_OPTIONS } from 'src/types/apps/benefitCatalogTypes'

interface BenefitTypeRowActions {
  onEdit: (type: BenefitType) => void
  onDelete: (type: BenefitType) => void
  canManage: boolean
}

const outputModeLabel = (value: string) => OUTPUT_MODE_OPTIONS.find(option => option.value === value)?.label ?? value

const requirementsTooltip = (type: BenefitType) =>
  type.requirements
    .map(item => `${item.position}. ${item.documentType?.name ?? '—'}${item.isRequired ? '' : ' (opcional)'}`)
    .join('\n')

export const buildBenefitTypeColumns = ({ onEdit, onDelete, canManage }: BenefitTypeRowActions): GridColDef<BenefitType>[] => [
  {
    field: 'name',
    headerName: 'Tipo de prestación',
    minWidth: 260,
    flex: 0.35,
    renderCell: ({ row }) => (
      <Box sx={{ overflow: 'hidden' }}>
        <Typography variant='body2' noWrap sx={{ fontWeight: 600 }}>
          {row.name}
        </Typography>
        <Typography variant='caption' noWrap sx={{ display: 'block', color: 'text.secondary' }}>
          {row.healthInsurer || 'Sin obra social'}
        </Typography>
      </Box>
    )
  },
  {
    field: 'requirements',
    headerName: 'Documentos requeridos',
    minWidth: 200,
    flex: 0.25,
    sortable: false,
    renderCell: ({ row }) => {
      const required = row.requirements.filter(item => item.isRequired).length

      return (
        <Tooltip title={<Box sx={{ whiteSpace: 'pre-line' }}>{requirementsTooltip(row)}</Box>}>
          <Typography variant='body2'>
            {required} obligatorios · {row.requirements.length - required} opcionales
          </Typography>
        </Tooltip>
      )
    }
  },
  {
    field: 'outputMode',
    headerName: 'Entrega',
    minWidth: 200,
    flex: 0.2,
    renderCell: ({ row }) => <Typography variant='body2'>{outputModeLabel(row.outputMode)}</Typography>
  },
  {
    field: 'isActive',
    headerName: 'Estado',
    minWidth: 110,
    flex: 0.1,
    renderCell: ({ row }) => <ActiveStatusChip isActive={row.isActive} />
  },
  ...(canManage
    ? [
        {
          field: 'actions',
          headerName: 'Acciones',
          minWidth: 110,
          sortable: false,
          renderCell: ({ row }) => <RowActionButtons onEdit={() => onEdit(row)} onDelete={() => onDelete(row)} />
        } as GridColDef<BenefitType>
      ]
    : [])
]
