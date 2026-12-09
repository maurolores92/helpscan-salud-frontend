import { useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'
import Tab from '@mui/material/Tab'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import apiConnector from 'src/services/api.service'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import { UsersType } from 'src/types/apps/userTypes'
import UserDetailLeft from 'src/views/apps/user/view/UserDetailLeft'
import ActivityTimeline from 'src/views/apps/profile/ActivityTimeline'
import UserPermissionsTab from 'src/views/apps/user/view/UserPermissionsTab'

const UserDetailPage = () => {
  const router = useRouter()
  const { id } = router.query
  const ability = useContext(AbilityContext)
  const canEditUser = Boolean(ability?.can('update', 'users'))

  // Resultado de la carga asociado al id pedido: mientras no coincida con el id actual, se está cargando.
  const [result, setResult] = useState<{ id: string; user: UsersType | null; error: string | null } | null>(null)
  const loading = !id || result?.id !== String(id)
  const user = result?.user ?? null
  const error = result?.error ?? null
  const setUser = (next: UsersType) => setResult(previous => (previous ? { ...previous, user: next } : previous))
  const [activeTab, setActiveTab] = useState<string>('actividad')

  useEffect(() => {
    if (!id) return

    const requestedId = String(id)
    apiConnector
      .get<UsersType>(`/users/${requestedId}`)
      .then((data: any) => setResult({ id: requestedId, user: data, error: null }))
      .catch(() => setResult({ id: requestedId, user: null, error: 'No se pudo cargar el usuario' }))
  }, [id])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 300 }}>
        <Typography color='error'>{error ?? 'Usuario no encontrado'}</Typography>
      </Box>
    )
  }

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, md: 4, lg: 4 }}>
        <UserDetailLeft user={user} onUserUpdated={setUser} />
      </Grid>

      <Grid size={{ xs: 12, md: 8, lg: 8 }}>
        <TabContext value={activeTab}>
          <TabList onChange={(_e, newValue) => setActiveTab(newValue)}>
            <Tab value='actividad' label='Actividad' />
            {canEditUser && <Tab value='permisos' label='Excepciones' />}
          </TabList>
          <Box sx={{ mt: 4 }}>
            <TabPanel value='actividad' sx={{ p: 0 }}>
              <ActivityTimeline userId={user.id} />
            </TabPanel>
            {canEditUser && (
              <TabPanel value='permisos' sx={{ p: 0 }}>
                <UserPermissionsTab
                  userId={user.id}
                  userDirectPermissions={user.directPermissions || []}
                  userRolePermissions={user.role?.permissions || []}
                />
              </TabPanel>
            )}
          </Box>
        </TabContext>
      </Grid>
    </Grid>
  )
}

UserDetailPage.acl = {
  action: 'read',
  subject: 'users'
}

export default UserDetailPage
