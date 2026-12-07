import { Suspense } from 'react'
import ProjetosArchiveClient from './projetos-archive-client'

export default function ProjetosPage() {
  return (
    <Suspense fallback={null}>
      <ProjetosArchiveClient />
    </Suspense>
  )
}
