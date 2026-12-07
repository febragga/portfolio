'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useLocale } from '@/components/locale-provider'

function CopyIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="1" />
      <path d="M5 15H4V4H15V5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
      <path d="M4.5 12.5L9.5 17.5L19.5 6.5" />
    </svg>
  )
}

export default function CopyAction({
  value,
  label,
  copiedLabel,
  toastTitle,
  toastDescription,
  showToast = false,
  className = 'copy-pill',
}) {
  const { dictionary } = useLocale()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  const resolvedLabel = label || dictionary.common.copy
  const resolvedCopiedLabel = copiedLabel || dictionary.common.copied
  const resolvedToastTitle = toastTitle || dictionary.common.copiedToastTitle

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (showToast) {
        toast.success(resolvedToastTitle, {
          description: toastDescription || value,
        })
      }
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error(dictionary.common.copyErrorToast, {
        description: value,
      })
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleCopy}
      data-copied={copied ? 'true' : undefined}
      aria-live="polite"
    >
      <span className="copy-pill__icon" aria-hidden="true">
        {copied ? <CheckIcon /> : <CopyIcon />}
      </span>
      <span>{copied ? resolvedCopiedLabel : resolvedLabel}</span>
    </button>
  )
}
