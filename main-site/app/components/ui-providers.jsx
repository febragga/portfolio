'use client'

import { useLayoutEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Tooltip } from '@base-ui/react/tooltip'
import { Toaster } from 'sonner'
import { syncThemePreference, useResolvedTheme } from '@/components/use-theme'
import { useLocale } from '@/components/locale-provider'

export default function UiProviders({ children }) {
  const { locale } = useLocale()
  const theme = useResolvedTheme()

  useLayoutEffect(() => {
    syncThemePreference()
  }, [locale])

  return (
    <MotionConfig reducedMotion="user">
      <Tooltip.Provider delay={280}>
        {children}
        <Toaster
          position="bottom-right"
          theme={theme}
          className="architectural-toaster"
          duration={2600}
          visibleToasts={3}
        />
      </Tooltip.Provider>
    </MotionConfig>
  )
}
