import PatientsListView from 'src/views/apps/patients/list/PatientsListView'

const PatientsPage = () => <PatientsListView />

PatientsPage.acl = {
  action: 'read',
  subject: 'patients'
}

export default PatientsPage
