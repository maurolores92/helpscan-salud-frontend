import DocumentTypesListView from 'src/views/apps/document-types/DocumentTypesListView'

const DocumentTypesPage = () => <DocumentTypesListView />

DocumentTypesPage.acl = {
  action: 'read',
  subject: 'benefit_types'
}

export default DocumentTypesPage
