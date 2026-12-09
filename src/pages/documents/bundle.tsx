import { useRouter } from 'next/router'
import DocumentBundleView from 'src/views/apps/document-tools/bundle/DocumentBundleView'

const parsePositiveIds = (value: string | string[] | undefined) =>
  String(value ?? '')
    .split(',')
    .map(Number)
    .filter(id => Number.isInteger(id) && id > 0)

const DocumentBundlePage = () => {
  const { caseFileId, ids } = useRouter().query
  const [parsedCaseFileId] = parsePositiveIds(caseFileId)

  return <DocumentBundleView caseFileId={parsedCaseFileId ?? null} documentIds={parsePositiveIds(ids)} />
}

DocumentBundlePage.acl = {
  action: 'read',
  subject: 'documents'
}

export default DocumentBundlePage
