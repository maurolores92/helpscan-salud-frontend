import { createAsyncThunk } from '@reduxjs/toolkit'
import apiConnector from 'src/services/api.service'
import { withApiError } from 'src/store/apiThunkErrors'
import type { SignaturePlacement, SignDocumentResponse } from 'src/types/apps/documentSignatureTypes'

/**
 * Firma electrónica de documentos: estampa la firma del usuario logueado en una o varias hojas y sella el PDF.
 * Operación puntual sin estado compartido: solo thunks, sin slice.
 */
export const signDocument = createAsyncThunk(
  'documentSignatures/sign',
  withApiError(({ documentId, placements }: { documentId: number; placements: SignaturePlacement[] }) =>
    apiConnector.post<SignDocumentResponse>(`/documents/${documentId}/sign`, { placements })
  )
)
