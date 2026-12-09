import React from 'react'
import Button from '@mui/material/Button'
import Icon from 'src/@core/components/icon'
import { ConfirmActionDialog } from 'src/components/common/ConfirmActionDialog'
import { useCatalogSeed } from '../hooks/useCatalogSeed'

/** Botón para cargar el catálogo sugerido de IOMA (idempotente, no pisa lo existente). */
const CatalogSeedButton = () => {
  const { confirmOpen, openConfirm, closeConfirm, seeding, seed } = useCatalogSeed()

  return (
    <>
      <Button variant='outlined' onClick={openConfirm} disabled={seeding} startIcon={<Icon icon='tabler:wand' />}>
        Cargar catálogo sugerido
      </Button>
      <ConfirmActionDialog
        open={confirmOpen}
        title='¿Cargar el catálogo sugerido para IOMA?'
        content='Se agregarán tipos de documento y tipos de prestación de referencia (internación clínica y quirúrgica, prácticas ambulatorias, consultas y rehabilitación). No se modifica ni duplica lo que ya existe; después podés editarlo libremente.'
        confirmText='Sí, cargar'
        cancelText='Cancelar'
        color='primary'
        icon='tabler:wand'
        loading={seeding}
        onConfirm={seed}
        onCancel={closeConfirm}
      />
    </>
  )
}

export default CatalogSeedButton
