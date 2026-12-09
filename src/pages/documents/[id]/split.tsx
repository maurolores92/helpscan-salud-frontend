import { useRouter } from 'next/router'
import PdfSplitWorkspaceView from 'src/views/apps/document-tools/split/PdfSplitWorkspaceView'

const DocumentSplitPage = () => {
  const { id, caseFileId } = useRouter().query
  const documentId = Number(id)
  const initialCaseFileId = Number(caseFileId)

  return (
    <PdfSplitWorkspaceView
      documentId={Number.isInteger(documentId) && documentId > 0 ? documentId : null}
      initialCaseFileId={Number.isInteger(initialCaseFileId) && initialCaseFileId > 0 ? initialCaseFileId : null}
    />
  )
}

DocumentSplitPage.acl = {
  action: 'upload',
  subject: 'documents'
}

export default DocumentSplitPage
