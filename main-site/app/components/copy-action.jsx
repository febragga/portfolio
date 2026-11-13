'use client'

import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

export default function CopyAction({
  value,
  label = 'Copiar',
  copiedLabel = 'Copiado',
  toastTitle = 'Copiado para a área de transferência',
  toastDescription,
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
      toast.success(toastTitle, {
        description: toastDescription || value,
      })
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
      <span>{copied ? `${copiedLabel} ✓` : label}</span>
    </button>
  )
}
