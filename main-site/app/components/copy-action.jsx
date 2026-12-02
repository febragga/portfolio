'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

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
  label = 'Copiar',
  copiedLabel = 'Copiado',
  toastTitle = 'Copiado para a área de transferência',
  toastDescription,
  showToast = false,
  className = 'copy-pill',
}) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => {
    window.clearTimeout(timerRef.current)
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (showToast) {
        toast.success(toastTitle, {
          description: toastDescription || value,
        })
      }
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Não foi possível copiar automaticamente', {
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
      <span>{copied ? copiedLabel : label}</span>
    </button>
  )
}
