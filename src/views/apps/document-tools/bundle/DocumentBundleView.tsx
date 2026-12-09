import React from 'react'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import BundleDownloadCard from './BundleDownloadCard'
import BundleOrderList from './BundleOrderList'
import { useBundleOrder } from './hooks/useBundleOrder'
import { BundleSourceQuery, useBundleSource } from './hooks/useBundleSource'

/** Armar entrega: ordenar documentos arrastrando y descargarlos como PDF único o ZIP. */
const DocumentBundleView = (query: BundleSourceQuery) => {
  const { source, loading, hasInput } = useBundleSource(query)
  const order = useBundleOrder(source?.key ?? null, source?.items ?? [])
  const backHref = source?.caseFileId ? `/case-files/${source.caseFileId}` : '/documents'
  const totalPages = order.items.reduce((sum, item) => sum + (item.pageCount ?? 0), 0)

  if (!hasInput) {
    return <Alert severity='info'>Elegí documentos desde Documentos o abrí la entrega desde un expediente.</Alert>
  }
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 20 }}>
        <CircularProgress />
      </Box>
    )
  }
  if (!source || source.error) return <Alert severity='error'>{source?.error ?? 'No se pudo cargar la entrega'}</Alert>

  return (
    <Grid container spacing={6}>
      <Grid size={{ xs: 12, md: 8 }}>
        <Card>
          <CardHeader
            title='Armar entrega'
            subheader='Arrastrá los documentos para definir el orden en que se envían'
            action={
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button color='secondary' onClick={order.reset} startIcon={<Icon icon='tabler:arrow-back-up' />}>
                  Restablecer orden
                </Button>
                <Button component={Link} href={backHref} startIcon={<Icon icon='tabler:arrow-left' />}>
                  Volver
                </Button>
              </Box>
            }
          />
          <CardContent>
            <BundleOrderList items={order.items} onMove={order.move} onRemove={order.remove} />
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <BundleDownloadCard
          defaults={{ name: source.defaultName, mode: source.defaultMode }}
          orderedIds={order.items.map(item => item.documentId)}
          totalPages={totalPages}
        />
      </Grid>
    </Grid>
  )
}

export default DocumentBundleView
