/** Firma estampada en una hoja del PDF. */
export interface PageSignature {
  page: number
  signerName: string
  signerUserId: number | null
  signedAt: string
  /** Documento firmado del que se copió la hoja (al separar hojas o generar documentos). */
  inheritedFromDocumentId?: number
}

/** Firmas electrónicas del documento. `signerName`/`signedAt` resumen la última firma. */
export interface DocumentSignatureInfo {
  signerName: string
  signedAt: string
  /** Firmas por hoja. Ausente en las firmas anteriores a la firma por hoja (usar `page`). */
  pages?: PageSignature[]
  /** @deprecated Hoja de la firma única, previo a la firma por hoja. */
  page?: number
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
  /** Hojas firmadas en esta operación. */
  signedPages: number[]
  /** Adjuntos de expedientes que pasaron a apuntar al documento firmado (solo en la primera firma). */
  replacedAttachments: number
}
