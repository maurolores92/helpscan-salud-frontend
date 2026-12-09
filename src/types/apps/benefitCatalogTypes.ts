export type CaseFileOutputMode = 'SINGLE_PDF' | 'SEPARATE_FILES'

export const OUTPUT_MODE_OPTIONS: { value: CaseFileOutputMode; label: string }[] = [
  { value: 'SINGLE_PDF', label: 'Un único PDF ordenado' },
  { value: 'SEPARATE_FILES', label: 'Archivos separados en orden' }
]

export interface ClinicalDocumentType {
  id: number
  name: string
  description: string | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ClinicalDocumentTypePayload {
  name: string
  description?: string | null
  isActive?: boolean
}

export interface BenefitTypeRequirement {
  id: number
  documentTypeId: number
  position: number
  isRequired: boolean
  allowMultiple: boolean
  notes: string | null
  documentType?: { id: number; name: string; isActive: boolean } | null
}

export interface BenefitType {
  id: number
  name: string
  description: string | null
  healthInsurer: string | null
  outputMode: CaseFileOutputMode
  isActive: boolean
  updatedAt?: string
  requirements: BenefitTypeRequirement[]
}

export interface BenefitTypeRequirementPayload {
  id?: number
  documentTypeId: number
  isRequired: boolean
  allowMultiple: boolean
  notes?: string | null
}

export interface BenefitTypePayload {
  name: string
  description?: string | null
  healthInsurer?: string | null
  outputMode: CaseFileOutputMode
  isActive: boolean
  requirements: BenefitTypeRequirementPayload[]
}

export interface CatalogSeedResult {
  documentTypesCreated: number
  benefitTypesCreated: number
}
