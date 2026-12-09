import { FormFieldConfig } from 'src/components/common/FormFieldGrid'
import {
  AFFILIATE_CONDITION_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  PATIENT_DOCUMENT_TYPE_OPTIONS,
  PATIENT_SEX_OPTIONS
} from 'src/types/apps/patientTypes'
import { PatientFormValues } from './patientFormSchema'

export interface PatientFormSection {
  key: string
  title: string
  icon: string
  fields: FormFieldConfig<PatientFormValues>[]
}

/** Secciones del formulario de paciente: identificación, contacto, cobertura y datos clínicos básicos. */
export const PATIENT_FORM_SECTIONS: PatientFormSection[] = [
  {
    key: 'identity',
    title: 'Identificación',
    icon: 'tabler:id',
    fields: [
      { name: 'lastName', label: 'Apellido', required: true, md: 4 },
      { name: 'firstName', label: 'Nombre/s', required: true, md: 4 },
      { name: 'clinicalRecordNumber', label: 'N° Historia Clínica', placeholder: 'Ej: HC-00123', md: 4 },
      { name: 'documentType', label: 'Tipo de documento', md: 3, options: PATIENT_DOCUMENT_TYPE_OPTIONS },
      { name: 'documentNumber', label: 'N° de documento', required: true, placeholder: 'Ej: 30123456', md: 3 },
      { name: 'cuil', label: 'CUIL', placeholder: 'Ej: 20-30123456-3', md: 3 },
      { name: 'birthDate', label: 'Fecha de nacimiento', type: 'date', md: 3 },
      { name: 'sex', label: 'Sexo (según DNI)', md: 3, options: PATIENT_SEX_OPTIONS }
    ]
  },
  {
    key: 'contact',
    title: 'Contacto',
    icon: 'tabler:address-book',
    fields: [
      { name: 'phone', label: 'Teléfono', type: 'tel', placeholder: 'Ej: +54 221 400-0000', md: 4 },
      { name: 'email', label: 'Email', type: 'email', md: 4 },
      { name: 'address', label: 'Domicilio', placeholder: 'Calle, número, piso', md: 4 },
      { name: 'city', label: 'Localidad / Partido', md: 4 },
      { name: 'province', label: 'Provincia', placeholder: 'Ej: Buenos Aires', md: 4 },
      { name: 'postalCode', label: 'Código postal', md: 4 },
      { name: 'emergencyContactName', label: 'Contacto de emergencia', md: 4 },
      { name: 'emergencyContactRelationship', label: 'Vínculo', placeholder: 'Ej: Hija', md: 4 },
      { name: 'emergencyContactPhone', label: 'Teléfono de emergencia', type: 'tel', md: 4 }
    ]
  },
  {
    key: 'coverage',
    title: 'Cobertura',
    icon: 'tabler:shield-check',
    fields: [
      { name: 'healthInsurer', label: 'Obra social', placeholder: 'Ej: IOMA', md: 4 },
      { name: 'affiliateNumber', label: 'N° de afiliado', md: 4 },
      { name: 'insurancePlan', label: 'Plan', md: 4 },
      { name: 'affiliateCondition', label: 'Condición', md: 4, options: AFFILIATE_CONDITION_OPTIONS },
      { name: 'holderName', label: 'Titular (si es familiar)', md: 4 },
      { name: 'holderAffiliateNumber', label: 'N° de afiliado del titular', md: 4 }
    ]
  },
  {
    key: 'clinical',
    title: 'Datos clínicos básicos',
    icon: 'tabler:heart-rate-monitor',
    fields: [
      { name: 'bloodType', label: 'Grupo sanguíneo', md: 4, options: BLOOD_TYPE_OPTIONS },
      { name: 'primaryPhysician', label: 'Médico de cabecera', md: 8 },
      { name: 'allergies', label: 'Alergias', multiline: true, md: 6 },
      { name: 'usualMedication', label: 'Medicación habitual', multiline: true, md: 6 },
      { name: 'medicalHistory', label: 'Antecedentes / enfermedades crónicas', multiline: true, md: 12 },
      { name: 'notes', label: 'Observaciones', multiline: true, md: 12 }
    ]
  }
]
