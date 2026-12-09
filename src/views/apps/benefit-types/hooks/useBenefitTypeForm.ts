import { useEffect } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { createBenefitType, fetchDocumentTypes, updateBenefitType } from 'src/store/apps/benefitCatalog'
import { BenefitType } from 'src/types/apps/benefitCatalogTypes'
import {
  benefitTypeFormSchema,
  BenefitTypeFormValues,
  buildBenefitTypeFormDefaults,
  buildBenefitTypePayload,
  EMPTY_REQUIREMENT
} from '../form/benefitTypeFormSchema'

/** Alta / edición de tipo de prestación con su lista ordenada de requisitos. */
export const useBenefitTypeForm = (open: boolean, editing: BenefitType | null, onSaved: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const documentTypes = useSelector((state: RootState) => state.benefitCatalog.documentTypes)

  const form = useForm<BenefitTypeFormValues>({
    resolver: yupResolver(benefitTypeFormSchema),
    defaultValues: buildBenefitTypeFormDefaults()
  })
  const { reset, control } = form
  const requirements = useFieldArray({ control, name: 'requirements', keyName: 'fieldKey' })

  useEffect(() => {
    if (!open) return
    reset(buildBenefitTypeFormDefaults(editing))
    dispatch(fetchDocumentTypes())
  }, [open, editing, reset, dispatch])

  const submit = form.handleSubmit(async values => {
    const payload = buildBenefitTypePayload(values)
    try {
      if (editing) await dispatch(updateBenefitType({ id: editing.id, data: payload })).unwrap()
      else await dispatch(createBenefitType(payload)).unwrap()
      toast.success(editing ? 'Tipo de prestación actualizado' : 'Tipo de prestación creado')
      onSaved()
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo guardar el tipo de prestación'))
    }
  })

  return {
    form,
    submit,
    requirements,
    addRequirement: () => requirements.append({ ...EMPTY_REQUIREMENT }),
    documentTypeOptions: documentTypes
      .filter(type => type.isActive || editing?.requirements.some(item => item.documentTypeId === type.id))
      .map(type => ({ value: String(type.id), label: type.isActive ? type.name : `${type.name} (inactivo)` }))
  }
}
