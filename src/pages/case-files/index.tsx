import CaseFilesListView from 'src/views/apps/case-files/list/CaseFilesListView'

const CaseFilesPage = () => <CaseFilesListView />

CaseFilesPage.acl = {
  action: 'read',
  subject: 'case_files'
}

export default CaseFilesPage
