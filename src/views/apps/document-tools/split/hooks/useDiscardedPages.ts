import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchDocumentPageStatus, updateDiscardedPages } from 'src/store/apps/documentTools'
import { PageUsage } from 'src/types/apps/documentToolsTypes'
import { formatPageRanges } from '../splitGroupOperations'

const countLabel = (pages: number[]) => `${pages.length} ${pages.length === 1 ? 'hoja' : 'hojas'}`

/**
 * Hojas descartadas del lote (descarte lógico: el PDF original no cambia) y hojas ya usadas en
 * expedientes o documentos generados, que el servidor no deja descartar.
 */
export const useDiscardedPages = (documentId: number | null) => {
  const dispatch = useDispatch<AppDispatch>()
  const [discardedPages, setDiscardedPages] = useState<number[]>([])
  const [usedPages, setUsedPages] = useState<PageUsage[]>([])
  const [pending, setPending] = useState<number[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [showDiscarded, setShowDiscarded] = useState(true)

  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!documentId) return
    let cancelled = false
    dispatch(fetchDocumentPageStatus(documentId))
      .unwrap()
      .then(status => {
        if (cancelled) return
        setDiscardedPages(status.discardedPages)
        setUsedPages(status.usedPages)
      })

      // Sin estado de hojas el área de trabajo sigue funcionando: solo no muestra descartes.
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [dispatch, documentId, version])

  const reload = useCallback(() => setVersion(current => current + 1), [])

  const discarded = useMemo(() => new Set(discardedPages), [discardedPages])

  /** Guarda la nueva lista completa de hojas descartadas. Devuelve si se pudo guardar. */
  const persist = async (pages: number[], successMessage: string): Promise<boolean> => {
    if (!documentId) return false
    setSaving(true)
    try {
      const status = await dispatch(updateDiscardedPages({ documentId, pages })).unwrap()
      setDiscardedPages(status.discardedPages)
      setUsedPages(status.usedPages)

      // Cancela una recarga anterior todavía en curso (por ejemplo, la de después de guardar), que traería datos viejos.
      setVersion(current => current + 1)
      toast.success(successMessage)

      return true
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudieron actualizar las hojas descartadas'))

      return false
    } finally {
      setSaving(false)
    }
  }

  /** Descarta sin pedir confirmación (quien llama ya la pidió). */
  const discardPages = (pages: number[]) => {
    const added = pages.filter(page => !discarded.has(page))
    if (!added.length) return Promise.resolve(true)

    return persist([...discardedPages, ...added], `${countLabel(added)} descartadas (${formatPageRanges(added)})`)
  }

  const restorePages = (pages: number[]) => {
    const restored = pages.filter(page => discarded.has(page))
    if (!restored.length) return Promise.resolve(true)
    const keep = discardedPages.filter(page => !restored.includes(page))

    return persist(keep, `${countLabel(restored)} restauradas`)
  }

  return {
    discardedPages,
    usedPages,
    isDiscarded: (page: number) => discarded.has(page),
    saving,
    showDiscarded,
    toggleShowDiscarded: () => setShowDiscarded(current => !current),
    reload,
    discardPages,
    restorePages,

    /** Descarte con confirmación: primero se piden, después se confirman. */
    pending,
    requestDiscard: (pages: number[]) => {
      const used = new Set(usedPages.map(item => item.page))
      const blocked = pages.filter(page => used.has(page))
      if (blocked.length) {
        toast.error(
          `Las hojas ${formatPageRanges(blocked)} ya están guardadas en un expediente o en un documento generado. Quitá su asociación y guardá antes de descartarlas.`,
          { duration: 6000 }
        )

        return
      }
      setPending(pages.filter(page => !discarded.has(page)))
    },
    cancelDiscard: () => setPending(null),
    confirmDiscard: async () => {
      if (!pending) return false
      const done = await discardPages(pending)
      if (done) setPending(null)

      return done
    }
  }
}

export type DiscardedPagesState = ReturnType<typeof useDiscardedPages>
