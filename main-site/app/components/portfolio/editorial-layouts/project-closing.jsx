'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useLocale } from '@/components/locale-provider'

/**
 * Layout J — Project Closing
 * Quiet architectural rule closing a project narrative, offering a deep-link
 * copy action and an unobtrusive "View full project" link to the Projects archive.
 */
export default function ProjectClosing({ block, project, compact = false }) {
  const { dictionary } = useLocale()
  const p = dictionary.portfolio
  const [copied, setCopied] = useState(false)
  const meta = block?.meta || {}
  const plateCount = meta.plateCount ?? project.allMedia.filter((m) => m.type === 'image').length
  const docCount = meta.documentCount ?? project.allMedia.filter((m) => m.type === 'pdf').length

  const copyAnchor = async () => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    url.hash = project.anchorId
    window.history.replaceState(window.history.state, '', url)

    try {
      await navigator.clipboard.writeText(url.toString())
      setCopied(true)
      toast.success(p.copyAnchorToast, { description: project.title })
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error(p.copyAnchorError)
    }
  }

  return (
    <footer className={`pf-closing ${compact ? 'pf-closing--compact' : ''}`}>
      <div className="pf-editorial-grid pf-closing__grid">
        <div className="pf-closing__meta technical-label">
          <span className="technical-label--blue">{project.archiveCode}</span>
          <span>{project.title}</span>
          <span>
            {String(plateCount).padStart(2, '0')}{' '}
            {plateCount === 1 ? p.projectPlatesSingular : p.projectPlatesPlural}
            {docCount > 0
              ? ` · ${String(docCount).padStart(2, '0')} ${docCount === 1 ? p.projectDocsSingular : p.projectDocsPlural}`
              : ''}
          </span>
        </div>

        <div className="pf-closing__actions">
          <button
            type="button"
            className="pf-closing__copy technical-label"
            onClick={copyAnchor}
            data-copied={copied ? 'true' : undefined}
          >
            {copied ? `${p.copiedAnchorLink} ✓` : p.copyAnchorLink}
          </button>

          <Link href={project.sourceUrl} className="text-link pf-closing__source-link">
            {p.viewFullProject}
          </Link>
        </div>
      </div>
    </footer>
  )
}
