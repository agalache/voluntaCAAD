import { DocumentsContactSection } from './documentos/DocumentsContactSection'
import { DocumentsHeaderSection } from './documentos/DocumentsHeaderSection'
import { DocumentsListSection } from './documentos/DocumentsListSection'

export function DocumentsPage() {
  return (
    <>
      <DocumentsHeaderSection />
      <DocumentsListSection />
      <DocumentsContactSection />
    </>
  )
}
