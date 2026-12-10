/** "10/12/2026 14:32" en hora de Argentina (igual que la leyenda que estampa el servidor). */
export const formatSignatureDate = (date: Date): string =>
  new Intl.DateTimeFormat('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  })
    .format(date)
    .replace(',', '')

export const buildSignerName = (user: { name?: string | null; lastName?: string | null } | null): string =>
  [user?.name, user?.lastName]
    .map(value => value?.trim())
    .filter(Boolean)
    .join(' ') || 'Usuario'

/** Leyenda de dos líneas que acompaña la firma (vista previa: la fecha real la pone el servidor al firmar). */
export const buildSignatureCaption = (signerName: string, date: Date): [string, string] => [
  `Firmado electrónicamente por ${signerName}`,
  `${formatSignatureDate(date)} · HelpScan Salud`
]
