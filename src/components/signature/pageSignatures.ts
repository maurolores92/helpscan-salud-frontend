import type { DocumentSignatureInfo, PageSignature } from 'src/types/apps/documentSignatureTypes'

/** Firmas por hoja (compatible con la firma única anterior a la firma por hoja). */
export const getPageSignatures = (info: DocumentSignatureInfo | null | undefined): PageSignature[] => {
  if (!info) return []
  if (info.pages) return info.pages

  return [{ page: info.page ?? 1, signerName: info.signerName, signerUserId: null, signedAt: info.signedAt }]
}

export const getSignaturesOnPage = (info: DocumentSignatureInfo | null | undefined, page: number): PageSignature[] =>
  getPageSignatures(info).filter(signature => signature.page === page)

/** "1", "1 y 3", "1, 3 y 5". */
export const formatPageList = (pages: number[]): string => {
  const sorted = [...new Set(pages)].sort((a, b) => a - b).map(String)
  if (sorted.length <= 1) return sorted.join('')

  return `${sorted.slice(0, -1).join(', ')} y ${sorted[sorted.length - 1]}`
}

/** Hojas firmadas agrupadas por firmante: "Ana Pérez: hojas 1 y 3". */
export const describeSignersByPage = (info: DocumentSignatureInfo | null | undefined): string[] => {
  const bySigner = new Map<string, number[]>()
  getPageSignatures(info).forEach(signature =>
    bySigner.set(signature.signerName, [...(bySigner.get(signature.signerName) ?? []), signature.page])
  )

  return [...bySigner].map(
    ([signer, pages]) => `${signer}: ${new Set(pages).size === 1 ? 'hoja' : 'hojas'} ${formatPageList(pages)}`
  )
}
