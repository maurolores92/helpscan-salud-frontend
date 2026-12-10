import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Icon from 'src/@core/components/icon'
import { ConfirmActionDialog } from 'src/components/common/ConfirmActionDialog'
import type { DocumentSigningState } from 'src/hooks/useDocumentSigning'
import { formatPageList } from './pageSignatures'
import SignaturePlacementLayer from './SignaturePlacementLayer'
import SignatureSetupDialog from './SignatureSetupDialog'

interface SigningProps {
  signing: DocumentSigningState
}

interface PageSigningProps extends SigningProps {
  /** Hoja abierta en el visor. */
  page: number | null
}

const pagesLabel = (pages: number[]) => `${pages.length === 1 ? 'la hoja' : 'las hojas'} ${formatPageList(pages)}`

/** Botones del visor: "Agregar firma" y, mientras se ubica, "Cancelar" / "Repetir en todas" / "Firmar". */
export const DocumentSigningActions = ({ signing, page }: PageSigningProps) => {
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

  const count = signing.placements.length
  const canRepeat = page !== null && signing.pageCount > 1 && Boolean(signing.placementOn(page)) && count < signing.pageCount

  return (
    <>
      <Button color='secondary' onClick={signing.cancel}>
        Cancelar
      </Button>
      {canRepeat && (
        <Button startIcon={<Icon icon='tabler:copy' />} onClick={() => signing.repeatOnAllPages(page)}>
          Repetir en todas las hojas
        </Button>
      )}
      <Button
        variant='contained'
        disabled={!count}
        startIcon={<Icon icon='tabler:writing-sign' />}
        onClick={signing.requestConfirm}
      >
        {count > 1 ? `Firmar ${count} hojas` : 'Firmar'}
      </Button>
    </>
  )
}

/** Instrucción visible mientras se ubica la firma. */
export const DocumentSigningNotice = ({ signing, page }: PageSigningProps) => {
  if (!signing.placing) return null
  const pages = signing.placements.map(placement => placement.page)
  const onThisPage = page !== null && Boolean(signing.placementOn(page))

  const message = !pages.length
    ? 'Hacé clic en la hoja donde querés poner tu firma. Podés firmar varias hojas: pasá de hoja y volvé a hacer clic.'
    : onThisPage
      ? `Firma en ${pagesLabel(pages)}. Arrastrala para moverla, tirá de la esquina para agrandarla o quitala con la ✕.`
      : `Firma en ${pagesLabel(pages)}. Hacé clic en esta hoja para firmarla también.`

  return (
    <Alert severity='info' icon={<Icon icon='tabler:pointer' />} sx={{ mb: 3 }}>
      {message}
    </Alert>
  )
}

/** Capa de la hoja abierta: muestra y permite mover o quitar la firma (solo mientras se ubica). */
export const DocumentSigningOverlay = ({ signing, page }: SigningProps & { page: number }) => {
  if (!signing.placing || !signing.signature || !signing.imageAspect) return null

  return (
    <SignaturePlacementLayer
      signature={signing.signature}
      imageAspect={signing.imageAspect}
      captionLines={signing.captionLines}
      box={signing.placementOn(page)}
      onChange={next => signing.placeOnPage(page, next)}
      onRemove={() => signing.removeFromPage(page)}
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
      title={signing.placements.length > 1 ? `¿Firmar ${signing.placements.length} hojas?` : '¿Firmar la hoja?'}
      content={`Se estampará tu firma en ${pagesLabel(signing.placements.map(placement => placement.page))} y el PDF quedará sellado. Las firmas no se pueden quitar; sí podés agregar más después.`}
      confirmText='Firmar'
      icon='tabler:signature'
      loading={signing.submitting}
      onConfirm={() => void signing.confirm()}
      onCancel={signing.closeConfirm}
    />
  </>
)
