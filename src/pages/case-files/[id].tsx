import { useRouter } from 'next/router'
import CaseFileDetailView from 'src/views/apps/case-files/view/CaseFileDetailView'

const CaseFileDetailPage = () => {
  const { id } = useRouter().query
  const caseFileId = Number(id)

  return <CaseFileDetailView caseFileId={Number.isInteger(caseFileId) && caseFileId > 0 ? caseFileId : null} />
}

CaseFileDetailPage.acl = {
  action: 'read',
  subject: 'case_files'
}

export default CaseFileDetailPage
