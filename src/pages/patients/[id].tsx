import { useRouter } from 'next/router'
import PatientDetailView from 'src/views/apps/patients/view/PatientDetailView'

const PatientDetailPage = () => {
  const { id } = useRouter().query
  const patientId = Number(id)

  return <PatientDetailView patientId={Number.isInteger(patientId) && patientId > 0 ? patientId : null} />
}

PatientDetailPage.acl = {
  action: 'read',
  subject: 'patients'
}

export default PatientDetailPage
