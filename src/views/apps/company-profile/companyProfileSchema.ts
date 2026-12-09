import * as yup from 'yup'

export interface CompanyProfileData {
  id: number
  name: string
  slug: string
  legalName?: string | null
  tradeName?: string | null
  taxId?: string | null
  taxCondition?: string | null
  email?: string | null
  phone?: string | null
  address?: string | null
}

export const TAX_CONDITION_OPTIONS = [
  'Responsable Inscripto',
  'Monotributista',
  'Exento',
  'Consumidor Final',
  'Sujeto No Categorizado'
]

export const companyProfileSchema = yup.object({
  name: yup.string().trim().required('El nombre es obligatorio').max(150),
  legalName: yup.string().trim().max(200).default(''),
  tradeName: yup.string().trim().max(200).default(''),
  taxId: yup.string().trim().max(50).default(''),
  taxCondition: yup.string().trim().max(60).default(''),
  email: yup
    .string()
    .trim()
    .default('')
    .test('valid-email', 'Ingresá un correo válido', val => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)),
  phone: yup.string().trim().max(50).default(''),
  address: yup.string().trim().max(255).default('')
})

export type CompanyProfileFormValues = yup.InferType<typeof companyProfileSchema>

export const EMPTY_PROFILE_VALUES: CompanyProfileFormValues = {
  name: '',
  legalName: '',
  tradeName: '',
  taxId: '',
  taxCondition: '',
  email: '',
  phone: '',
  address: ''
}

export const toProfileFormValues = (profile: CompanyProfileData): CompanyProfileFormValues => ({
  name: profile.name || '',
  legalName: profile.legalName || '',
  tradeName: profile.tradeName || '',
  taxId: profile.taxId || '',
  taxCondition: profile.taxCondition || '',
  email: profile.email || '',
  phone: profile.phone || '',
  address: profile.address || ''
})
