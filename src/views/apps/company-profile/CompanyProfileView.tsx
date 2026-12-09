import React, { useContext } from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import Icon from 'src/@core/components/icon'
import { AbilityContext } from 'src/layouts/components/acl/Can'
import CompanyProfileFormFields from './CompanyProfileFormFields'
import { useCompanyProfileForm } from './hooks/useCompanyProfileForm'

const CompanyProfileView = () => {
  const ability = useContext(AbilityContext)
  const canManage = ability.can('manage', 'company_profile')
  const { form, loading, profileMeta, submit } = useCompanyProfileForm(canManage)
  const {
    control,
    formState: { errors, isSubmitting }
  } = form

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Card>
      <CardHeader
        title='Datos de la Empresa'
        subheader='Información institucional de tu organización'
        action={
          profileMeta?.slug ? (
            <Chip size='small' variant='outlined' color='primary' label={`Tenant: ${profileMeta.slug}`} />
          ) : undefined
        }
      />
      <Divider />
      <CardContent>
        {!canManage && (
          <Alert severity='warning' sx={{ mb: 4 }}>
            Tenés acceso de solo lectura. Solamente un administrador con permiso para editar Datos de la Empresa puede
            modificar esta información.
          </Alert>
        )}

        <Box component='form' onSubmit={submit} noValidate>
          <Grid container spacing={4}>
            <CompanyProfileFormFields control={control} errors={errors} disabled={!canManage} />

            {canManage && (
              <Grid size={{ xs: 12 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  type='submit'
                  variant='contained'
                  color='primary'
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:device-floppy' />
                  }
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar Datos de la Empresa'}
                </Button>
              </Grid>
            )}
          </Grid>
        </Box>
      </CardContent>
    </Card>
  )
}

export default CompanyProfileView
