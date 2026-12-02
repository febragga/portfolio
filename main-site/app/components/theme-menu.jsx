'use client'

import { Menu } from '@base-ui/react/menu'
import { THEME_OPTIONS } from '@/lib/theme'
import { setThemePreference, useThemePreference } from '@/components/use-theme'

export function ThemeIcon({ theme }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {theme === 'light' && <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" /></>}
      {theme === 'dark' && <path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z" />}
      {theme === 'system' && <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M12 17v4m-4 0h8" /></>}
    </svg>
  )
}

export default function ThemeMenu() {
  const preference = useThemePreference()
  const current = THEME_OPTIONS.find(({ value }) => value === preference)

  return (
    <Menu.Root>
      <Menu.Trigger className="theme-trigger" aria-label={`Tema: ${current.label}`}>
        <ThemeIcon theme={preference} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner className="theme-positioner" align="end" sideOffset={8}>
          <Menu.Popup className="theme-menu">
            <Menu.RadioGroup value={preference} onValueChange={setThemePreference} aria-label="Tema do portfólio">
              {THEME_OPTIONS.map(({ value, label }) => (
                <Menu.RadioItem key={value} value={value} className="theme-menu__item">
                  <ThemeIcon theme={value} />
                  <span>{label}</span>
                  <Menu.RadioItemIndicator className="theme-menu__check">✓</Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
