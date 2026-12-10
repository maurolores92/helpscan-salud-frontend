/** Firma electrónica de un documento (o heredada del lote firmado del que se separó). */
export interface DocumentSignatureInfo {
  signerName: string
  signedAt: string
  /** Hoja donde se estampó la firma. */
  page: number
  /** SHA-256 del PDF sellado. */
  sha256: string
  certificateSubject: string
  inheritedFromDocumentId?: number
}

/** Recuadro de la firma en proporciones (0 a 1) de la hoja tal como se ve, con origen arriba a la izquierda. */
export interface SignatureBox {
  x: number
  y: number
  width: number
  height: number
}

export interface SignaturePlacement extends SignatureBox {
  page: number
}

export interface SignDocumentResponse {
  originalDocumentId: number
  document: {
    id: number
    title: string | null
    originalName: string
    pageCount: number | null
    signedAt: string
    signatureInfo: DocumentSignatureInfo
  }
  /** Adjuntos de expedientes que pasaron a apuntar al documento firmado. */
  replacedAttachments: number
}
