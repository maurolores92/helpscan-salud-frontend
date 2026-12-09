import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import * as yup from 'yup'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { downloadDocumentBundle } from 'src/store/apps/documentTools'
import { DocumentBundleMode } from 'src/types/apps/documentToolsTypes'

const bundleFormSchema = yup.object({
  name: yup.string().trim().required('Ingresá un nombre para el archivo').max(120, 'Máximo 120 caracteres'),
  mode: yup.mixed<DocumentBundleMode>().oneOf(['SINGLE_PDF', 'ZIP']).required()
})

export type BundleFormValues = yup.InferType<typeof bundleFormSchema>

/** Opciones de descarga (nombre y formato) y la descarga en el orden actual. */
export const useBundleDownloadForm = (defaults: BundleFormValues | null, orderedIds: number[]) => {
  const dispatch = useDispatch<AppDispatch>()
  const form = useForm<BundleFormValues>({
    resolver: yupResolver(bundleFormSchema),
    defaultValues: { name: '', mode: 'SINGLE_PDF' }
  })
  const { reset } = form
  const defaultName = defaults?.name
  const defaultMode = defaults?.mode

  useEffect(() => {
    if (defaultName !== undefined && defaultMode) reset({ name: defaultName, mode: defaultMode })
  }, [defaultName, defaultMode, reset])

  const submit = form.handleSubmit(async values => {
    if (!orderedIds.length) return
    try {
      await dispatch(downloadDocumentBundle({ ids: orderedIds, mode: values.mode, name: values.name.trim() })).unwrap()
      toast.success('Descarga generada')
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo generar la descarga'))
    }
  })

  return { form, submit }
}
