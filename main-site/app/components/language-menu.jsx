'use client'

import { Menu } from '@base-ui/react/menu'
import { usePathname, useRouter } from 'next/navigation'
import {
  buildLocaleSwitchUrl,
  LOCALES,
  LOCALE_META,
  persistLocalePreference,
} from '@/lib/i18n'
import { useLocale } from '@/components/locale-provider'

export function GlobeIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8" />
      <path d="M12 3a13.5 13.5 0 0 1 0 18a13.5 13.5 0 0 1 0-18Z" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg
      className="locale-trigger__chevron"
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 4.5L6 8L9.5 4.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export default function LanguageMenu() {
  const { locale, dictionary } = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const currentMeta = LOCALE_META[locale]

  const handleLocaleChange = (nextLocale) => {
    if (!nextLocale || nextLocale === locale) return
    persistLocalePreference(nextLocale)
    const search = typeof window !== 'undefined' ? window.location.search : ''
    const hash = typeof window !== 'undefined' ? window.location.hash : ''
    const nextUrl = buildLocaleSwitchUrl(nextLocale, pathname || '/', search, hash)
    router.push(nextUrl)
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className="locale-trigger"
        aria-label={`${dictionary.header.languageAriaPrefix}: ${currentMeta.nativeName} (${currentMeta.code})`}
      >
        <GlobeIcon size={16} />
        <span className="locale-trigger__code">{currentMeta.code}</span>
        <ChevronIcon />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="locale-positioner" align="end" sideOffset={8} collisionPadding={12}>
          <Menu.Popup className="locale-menu">
            <Menu.RadioGroup
              value={locale}
              onValueChange={handleLocaleChange}
              aria-label={dictionary.header.languageMenuLabel}
            >
              {LOCALES.map((optionLocale) => {
                const meta = LOCALE_META[optionLocale]
                return (
                  <Menu.RadioItem
                    key={optionLocale}
                    value={optionLocale}
                    className="locale-menu__item"
                  >
                    <span className="locale-menu__code">{meta.code}</span>
                    <span className="locale-menu__label" lang={meta.htmlLang}>
                      {meta.nativeName}
                    </span>
                    <Menu.RadioItemIndicator className="locale-menu__check">
                      ✓
                    </Menu.RadioItemIndicator>
                  </Menu.RadioItem>
                )
              })}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
