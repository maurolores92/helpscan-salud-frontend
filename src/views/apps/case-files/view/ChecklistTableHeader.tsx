import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { CHECKLIST_GRID_COLUMNS } from './checklistTableLayout'

const HeaderLabel = ({ children, align = 'left', hideOnMobile = false }: { children?: string; align?: 'left' | 'right'; hideOnMobile?: boolean }) => (
  <Typography
    variant='caption'
    sx={{
      display: hideOnMobile ? { xs: 'none', md: 'block' } : 'block',
      textAlign: align,
      fontWeight: 600,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      color: 'text.secondary'
    }}
  >
    {children}
  </Typography>
)

/** Encabezado de la tabla de documentación requerida (mismas columnas que las filas). */
const ChecklistTableHeader = () => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: CHECKLIST_GRID_COLUMNS,
      columnGap: 3,
      px: 4,
      py: 1.5,
      bgcolor: 'customColors.tableHeaderBg'
    }}
  >
    <HeaderLabel />
    <HeaderLabel>Tipo de documento</HeaderLabel>
    <HeaderLabel hideOnMobile>Requisito</HeaderLabel>
    <HeaderLabel hideOnMobile>Cargados</HeaderLabel>
    <HeaderLabel align='right'>Acciones</HeaderLabel>
  </Box>
)

export default ChecklistTableHeader
