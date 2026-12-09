// ** React Imports
import React, { useEffect, useState, useSyncExternalStore } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Slide from '@mui/material/Slide'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

const RESTORED_NOTICE_MS = 3500

const subscribeToConnection = (onChange: () => void) => {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)

  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

export const OfflineDetector = () => {
  // Estado de la conexión leído del navegador (en el servidor se asume online).
  const isOnline = useSyncExternalStore(
    subscribeToConnection,
    () => navigator.onLine,
    () => true
  )
  const [showRestored, setShowRestored] = useState<boolean>(false)

  // Aviso temporal de "conexión restablecida" al volver a estar online.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const handleOnline = () => {
      setShowRestored(true)
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => setShowRestored(false), RESTORED_NOTICE_MS)
    }
    const handleOffline = () => setShowRestored(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      if (timer) clearTimeout(timer)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Si está online y no hay aviso de conexión restablecida, no renderizar nada
  if (isOnline && !showRestored) return null

  return (
    <Slide direction='down' in={!isOnline || showRestored} mountOnEnter unmountOnExit>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 99999,
          px: 4,
          py: 2,
          pt: 'calc(env(safe-area-inset-top, 0px) + 8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          backgroundColor: isOnline ? '#2e7d32' : '#d32f2f',
          color: '#ffffff',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)',
          transition: 'background-color 0.3s ease',
        }}
      >
        <Icon
          icon={isOnline ? 'tabler:wifi' : 'tabler:wifi-off'}
          fontSize={22}
          style={{ flexShrink: 0 }}
        />
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='subtitle2' sx={{ color: '#fff', fontWeight: 700, lineHeight: 1.2 }}>
            {isOnline ? 'Conexión a internet restablecida' : 'Sin conexión a internet'}
          </Typography>
          {!isOnline && (
            <Typography variant='caption' sx={{ color: 'rgba(255,255,255,0.85)', display: 'block' }}>
              Se requiere conexión activa para operar en HelpCopies ERP
            </Typography>
          )}
        </Box>
      </Box>
    </Slide>
  )
}

export default OfflineDetector
