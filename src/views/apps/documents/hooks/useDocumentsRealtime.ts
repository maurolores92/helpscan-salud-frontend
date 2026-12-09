import { useCallback, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useNotificationSocket } from 'src/context/NotificationContext'
import { RootState } from 'src/store'

const REFRESH_DEBOUNCE_MS = 150

/**
 * Refresco en vivo del listado: eventos de socket (`documents:ftp-uploaded`, `documents:updated`)
 * y notificaciones `document.*`. Agrupa ráfagas de eventos en un único refresco.
 */
export const useDocumentsRealtime = (onRefresh: (documentId?: number) => void) => {
  const { socket } = useNotificationSocket()
  const latestNotification = useSelector((state: RootState) => state.notifications.notifications[0])
  const lastHandledNotifId = useRef<number | null>(latestNotification?.id ?? null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onRefreshRef = useRef(onRefresh)

  useEffect(() => {
    onRefreshRef.current = onRefresh
  }, [onRefresh])

  const scheduleRefresh = useCallback((documentId?: number) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      onRefreshRef.current(documentId)
    }, REFRESH_DEBOUNCE_MS)
  }, [])

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    []
  )

  useEffect(() => {
    if (!socket) return

    const handleEvent = (payload: { documentId?: number }) => scheduleRefresh(payload?.documentId)
    socket.on('documents:ftp-uploaded', handleEvent)
    socket.on('documents:updated', handleEvent)

    return () => {
      socket.off('documents:ftp-uploaded', handleEvent)
      socket.off('documents:updated', handleEvent)
    }
  }, [socket, scheduleRefresh])

  useEffect(() => {
    if (!latestNotification || latestNotification.id === lastHandledNotifId.current) return
    lastHandledNotifId.current = latestNotification.id
    if (!latestNotification.type?.startsWith('document.')) return

    scheduleRefresh(Number(latestNotification.data?.documentId || 0) || undefined)
  }, [latestNotification, scheduleRefresh])
}
