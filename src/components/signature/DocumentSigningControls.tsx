import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Icon from 'src/@core/components/icon'
import { ConfirmActionDialog } from 'src/components/common/ConfirmActionDialog'
import type { DocumentSigningState } from 'src/hooks/useDocumentSigning'
import SignaturePlacementLayer from './SignaturePlacementLayer'
import SignatureSetupDialog from './SignatureSetupDialog'

interface SigningProps {
  signing: DocumentSigningState
}

/** Botones del visor: "Agregar firma" y, mientras se ubica, "Cancelar" / "Firmar documento". */
export const DocumentSigningActions = ({ signing }: SigningProps) => {
  if (!signing.placing) {
    return (
      <Button
        variant='contained'
        disabled={signing.loadingSignature}
        startIcon={signing.loadingSignature ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:signature' />}
        onClick={signing.start}
      >
        Agregar firma
      </Button>
    )
  }

  return (
    <>
      <Button color='secondary' onClick={signing.cancel}>
        Cancelar
      </Button>
      <Button
        variant='contained'
        disabled={!signing.placement}
        startIcon={<Icon icon='tabler:writing-sign' />}
        onClick={signing.requestConfirm}
      >
        Firmar documento
      </Button>
    </>
  )
}

/** Instrucción visible mientras se ubica la firma. */
export const DocumentSigningNotice = ({ signing }: SigningProps) => {
  if (!signing.placing) return null
  const { placement } = signing

  return (
    <Alert severity='info' icon={<Icon icon='tabler:pointer' />} sx={{ mb: 3 }}>
      {placement
        ? `Firma en la hoja ${placement.page}. Arrastrala para moverla o tirá de la esquina para agrandarla.`
        : 'Hacé clic en la hoja donde querés poner tu firma.'}
    </Alert>
  )
}

/** Capa de la hoja abierta: muestra y permite mover la firma (solo mientras se ubica). */
export const DocumentSigningOverlay = ({ signing, page }: SigningProps & { page: number }) => {
  if (!signing.placing || !signing.signature || !signing.imageAspect) return null
  const box = signing.placement?.page === page ? signing.placement : null

  return (
    <SignaturePlacementLayer
      signature={signing.signature}
      imageAspect={signing.imageAspect}
      captionLines={signing.captionLines}
      box={box}
      onChange={next => signing.placeOnPage(page, next)}
    />
  )
}

/** Diálogos del flujo: crear la firma (si falta) y confirmar antes de sellar. */
export const DocumentSigningDialogs = ({ signing }: SigningProps) => (
  <>
    <SignatureSetupDialog
      open={signing.setupOpen}
      saving={signing.savingSignature}
      onSave={dataUrl => void signing.saveNewSignature(dataUrl)}
      onClose={signing.closeSetup}
    />
    <ConfirmActionDialog
      open={signing.confirmOpen}
      title='¿Firmar el documento?'
      content={`Se estampará tu firma en la hoja ${signing.placement?.page ?? ''} y el PDF quedará sellado: después no se podrá modificar, eliminar ni quitar de los expedientes. El original se conserva.`}
      confirmText='Firmar'
      icon='tabler:signature'
      loading={signing.submitting}
      onConfirm={() => void signing.confirm()}
      onCancel={signing.closeConfirm}
    />
  </>
)
