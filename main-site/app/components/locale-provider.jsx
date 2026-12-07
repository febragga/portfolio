'use client'

import { createContext, useContext } from 'react'
import { DEFAULT_LOCALE, getDictionary, resolveLocale } from '@/lib/i18n'

const LocaleContext = createContext({
  locale: DEFAULT_LOCALE,
  dictionary: getDictionary(DEFAULT_LOCALE),
})

export function LocaleProvider({ locale, children }) {
  const safeLocale = resolveLocale(locale)
  const dictionary = getDictionary(safeLocale)

  return (
    <LocaleContext.Provider value={{ locale: safeLocale, dictionary }}>
      {children}
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  return useContext(LocaleContext)
}
