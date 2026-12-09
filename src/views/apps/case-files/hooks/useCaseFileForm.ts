import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch, RootState } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { fetchBenefitTypes } from 'src/store/apps/benefitCatalog'
import { createCaseFile } from 'src/store/apps/caseFiles'
import { CaseFilePayload } from 'src/types/apps/caseFileTypes'
import { buildCaseFilePayload, CASE_FILE_FORM_DEFAULTS, caseFileFormSchema, CaseFileFormValues } from '../form/caseFileFormSchema'

export interface CaseFileFormOptions {
  /** Paciente con el que arranca el formulario. */
  initialPatientId?: number | null
  /** Devuelve un expediente ya existente para reutilizarlo en lugar de crear otro (o null). */
  findExisting?: (payload: CaseFilePayload) => Promise<number | null>
}

/** Apertura de un expediente nuevo (paciente + tipo de prestación). */
export const useCaseFileForm = (open: boolean, onCreated: (id: number) => void, options: CaseFileFormOptions = {}) => {
  const { initialPatientId = null, findExisting } = options
  const dispatch = useDispatch<AppDispatch>()
  const benefitTypes = useSelector((state: RootState) => state.benefitCatalog.benefitTypes)

  const form = useForm<CaseFileFormValues>({
    resolver: yupResolver(caseFileFormSchema),
    defaultValues: CASE_FILE_FORM_DEFAULTS
  })
  const { reset } = form

  useEffect(() => {
    if (!open) return
    reset({ ...CASE_FILE_FORM_DEFAULTS, patientId: (initialPatientId ?? '') as number })
    dispatch(fetchBenefitTypes())
  }, [open, initialPatientId, reset, dispatch])

  const submit = form.handleSubmit(async values => {
    try {
      const payload = buildCaseFilePayload(values)
      const existingId = findExisting ? await findExisting(payload) : null
      if (existingId) {
        toast.success(`El paciente ya tiene un expediente en curso de esa prestación (#${existingId}): se usa ese.`)
        onCreated(existingId)

        return
      }
      const created = await dispatch(createCaseFile(payload)).unwrap()
      toast.success('Expediente creado. Ya podés cargar los documentos.')
      onCreated(created.id)
    } catch (err) {
      toast.error(getRejectionMessage(err, 'No se pudo crear el expediente'))
    }
  })

  return {
    form,
    submit,
    benefitTypeOptions: benefitTypes
      .filter(type => type.isActive)
      .map(type => ({ value: String(type.id), label: type.name }))
  }
}
