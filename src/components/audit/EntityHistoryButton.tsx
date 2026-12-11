import React, { useContext, useState } from 'react'
import Button, { ButtonProps } from '@mui/material/Button'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import EntityHistoryDrawer, { EntityHistoryDrawerProps } from './EntityHistoryDrawer'

type EntityHistoryButtonProps = Pick<EntityHistoryDrawerProps, 'subject' | 'entityId' | 'title' | 'subtitle' | 'entityLabel'> & {
  variant?: ButtonProps['variant']
}

/**
 * Botón "Historial" que abre el panel de auditoría de la entidad.
 * Solo visible para quien puede ver la auditoría (por defecto, el administrador de la compañía).
 */
const EntityHistoryButton = ({ variant = 'outlined', ...drawerProps }: EntityHistoryButtonProps) => {
  const ability = useContext(AbilityContext)
  const [open, setOpen] = useState(false)

  if (!ability?.can('read', 'audits')) return null

  return (
    <>
      <Button variant={variant} color='secondary' startIcon={<Icon icon='tabler:history' />} onClick={() => setOpen(true)}>
        Historial
      </Button>
      <EntityHistoryDrawer {...drawerProps} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export default EntityHistoryButton
