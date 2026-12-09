import React from 'react'
import { Controller } from 'react-hook-form'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import FormControlLabel from '@mui/material/FormControlLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import { BUNDLE_MODE_OPTIONS } from 'src/types/apps/documentToolsTypes'
import { BundleFormValues, useBundleDownloadForm } from './hooks/useBundleDownloadForm'

interface BundleDownloadCardProps {
  defaults: BundleFormValues | null
  orderedIds: number[]
  totalPages: number
}

/** Formato de la entrega (PDF único o ZIP), nombre del archivo y descarga. */
const BundleDownloadCard = ({ defaults, orderedIds, totalPages }: BundleDownloadCardProps) => {
  const { form, submit } = useBundleDownloadForm(defaults, orderedIds)
  const {
    control,
    formState: { errors, isSubmitting }
  } = form

  return (
    <Card sx={{ position: { md: 'sticky' }, top: { md: 72 } }}>
      <CardHeader title='Descargar' subheader={`${orderedIds.length} documentos · ${totalPages} hojas`} />
      <CardContent>
        <Box component='form' onSubmit={submit} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <Controller
            name='mode'
            control={control}
            render={({ field }) => (
              <RadioGroup {...field} aria-label='Formato de descarga'>
                {BUNDLE_MODE_OPTIONS.map(option => (
                  <FormControlLabel
                    key={option.value}
                    value={option.value}
                    control={<Radio />}
                    sx={{ alignItems: 'flex-start', mb: 2 }}
                    label={
                      <Box sx={{ pt: 1 }}>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {option.label}
                        </Typography>
                        <Typography variant='caption' sx={{ color: 'text.secondary' }}>
                          {option.description}
                        </Typography>
                      </Box>
                    }
                  />
                ))}
              </RadioGroup>
            )}
          />
          <Controller
            name='name'
            control={control}
            render={({ field }) => (
              <TextField {...field} size='small' label='Nombre del archivo' error={Boolean(errors.name)} helperText={errors.name?.message} />
            )}
          />
          <Button
            type='submit'
            variant='contained'
            size='large'
            disabled={isSubmitting || !orderedIds.length}
            startIcon={isSubmitting ? <CircularProgress size={16} color='inherit' /> : <Icon icon='tabler:download' />}
          >
            {isSubmitting ? 'Generando...' : 'Descargar'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default BundleDownloadCard
