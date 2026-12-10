import { useCallback, useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import type { AppDispatch } from 'src/store'
import { fetchMySignature, saveMySignature } from 'src/store/apps/user'
import { useAuth } from 'src/hooks/useAuth'

/**
 * Firma del usuario logueado: la carga del servidor y la guarda o elimina,
 * manteniendo `hasSignature` del usuario en sesión al día.
 */
export const useMySignature = (enabled = true) => {
  const dispatch = useDispatch<AppDispatch>()
  const { user, setUser } = useAuth()
  const [signature, setSignature] = useState<string | null>(null)
  const [loading, setLoading] = useState(enabled)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    dispatch(fetchMySignature())
      .unwrap()
      .then(value => !cancelled && setSignature(value))
      .catch((message: string) => !cancelled && toast.error(message))
      .finally(() => !cancelled && setLoading(false))

    return () => {
      cancelled = true
    }
  }, [dispatch, enabled])

  const syncSessionUser = useCallback(
    (hasSignature: boolean) => {
      if (!user) return
      const updatedUser = { ...user, hasSignature }
      setUser(updatedUser)
      window.localStorage.setItem('userData', JSON.stringify(updatedUser))
    },
    [user, setUser]
  )

  const persist = useCallback(
    async (value: string | null, successMessage: string): Promise<boolean> => {
      setSaving(true)
      try {
        const saved = await dispatch(saveMySignature(value)).unwrap()
        setSignature(saved)
        syncSessionUser(Boolean(saved))
        toast.success(successMessage)

        return true
      } catch (message) {
        toast.error(String(message))

        return false
      } finally {
        setSaving(false)
      }
    },
    [dispatch, syncSessionUser]
  )

  const save = useCallback((dataUrl: string) => persist(dataUrl, 'Firma guardada'), [persist])
  const remove = useCallback(() => persist(null, 'Firma eliminada'), [persist])

  return { signature, loading, saving, save, remove }
}
