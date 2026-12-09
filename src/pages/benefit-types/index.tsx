import BenefitTypesListView from 'src/views/apps/benefit-types/list/BenefitTypesListView'

const BenefitTypesPage = () => <BenefitTypesListView />

BenefitTypesPage.acl = {
  action: 'read',
  subject: 'benefit_types'
}

export default BenefitTypesPage
