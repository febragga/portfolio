'use client'

import { MotionConfig } from 'framer-motion'
import { Tooltip } from '@base-ui/react/tooltip'
import { Toaster } from 'sonner'
import { useResolvedTheme } from '@/components/use-theme'

export default function UiProviders({ children }) {
  const theme = useResolvedTheme()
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
