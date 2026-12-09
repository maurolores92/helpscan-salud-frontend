import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import toast from 'react-hot-toast'
import apiConnector from 'src/services/api.service'
import {
  CompanyProfileData,
  CompanyProfileFormValues,
  companyProfileSchema,
  EMPTY_PROFILE_VALUES,
  toProfileFormValues
} from '../companyProfileSchema'
import { useTrackedLoad } from 'src/hooks/useTrackedLoad'

const errorMessage = (err: unknown, fallback: string) => {
  const e = err as { response?: { data?: { message?: string } }; message?: string }

  return e?.response?.data?.message || e?.message || fallback
}

/** Carga y guardado de los datos de la empresa del usuario autenticado (`/companies/my-profile`). */
export const useCompanyProfileForm = (canManage: boolean) => {
  const [profileMeta, setProfileMeta] = useState<CompanyProfileData | null>(null)

  const form = useForm<CompanyProfileFormValues>({
    resolver: yupResolver(companyProfileSchema),
    defaultValues: EMPTY_PROFILE_VALUES
  })
  const { reset } = form

  const loadProfile = useCallback(async () => {
    try {
      const res: CompanyProfileData = await apiConnector.get('/companies/my-profile')
      setProfileMeta(res)
      reset(toProfileFormValues(res))
    } catch (err) {
      toast.error(errorMessage(err, 'No se pudieron cargar los datos de la empresa'))
    }
  }, [reset])

  const { loading } = useTrackedLoad(loadProfile)

  const onSubmit = async (values: CompanyProfileFormValues) => {
    if (!canManage) return
    try {
      const res: { profile?: CompanyProfileData } = await apiConnector.patch('/companies/my-profile', values)
      if (res?.profile) setProfileMeta(res.profile)
      toast.success('Datos de la empresa guardados correctamente')
    } catch (err) {
      toast.error(errorMessage(err, 'Error al guardar los datos de la empresa'))
    }
  }

  return { form, loading, profileMeta, submit: form.handleSubmit(onSubmit) }
}
