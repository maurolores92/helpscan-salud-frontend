import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { createDocumentType, updateDocumentType } from 'src/store/apps/benefitCatalog'
import { ClinicalDocumentType } from 'src/types/apps/benefitCatalogTypes'
import {
  buildDocumentTypeFormDefaults,
  buildDocumentTypePayload,
  documentTypeFormSchema,
  DocumentTypeFormValues
} from '../documentTypeFormSchema'

/** Alta / edición de un tipo de documento. */
export const useDocumentTypeForm = (open: boolean, editing: ClinicalDocumentType | null, onSaved: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const form = useForm<DocumentTypeFormValues>({
    resolver: yupResolver(documentTypeFormSchema),
    defaultValues: buildDocumentTypeFormDefaults()
  })
  const { reset } = form

  useEffect(() => {
    if (open) reset(buildDocumentTypeFormDefaults(editing))
  }, [open, editing, reset])

  const submit = form.handleSubmit(async values => {
    const payload = buildDocumentTypePayload(values)
    try {
      if (editing) await dispatch(updateDocumentType({ id: editing.id, data: payload })).unwrap()
      else await dispatch(createDocumentType(payload)).unwrap()
      toast.success(editing ? 'Tipo de documento actualizado' : 'Tipo de documento creado')
      onSaved()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo guardar el tipo de documento'))
    }
  })

  return { form, submit }
}
