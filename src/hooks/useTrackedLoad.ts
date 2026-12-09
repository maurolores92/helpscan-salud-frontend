import { useEffect, useState } from 'react'

/**
 * Ejecuta una carga asíncrona (memoizada con `useCallback`) al montar y cada vez que cambia,
 * y expone `loading` sin hacer setState síncrono dentro del efecto.
 * La función de carga guarda sus datos con setState después de sus `await`.
 * `reload()` la vuelve a ejecutar mostrando el indicador de carga.
 */
export const useTrackedLoad = (load: () => Promise<unknown>, enabled = true) => {
  const [version, setVersion] = useState(0)
  const [completed, setCompleted] = useState<{ load: () => Promise<unknown>; version: number } | null>(null)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    load()
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setCompleted({ load, version })
      })

    return () => {
      cancelled = true
    }
  }, [load, version, enabled])

  return {
    loading: enabled && (completed?.load !== load || completed.version !== version),
    reload: () => setVersion(previous => previous + 1)
  }
}
