/**
 * Curated minimalist architectural software mini-logos.
 * Unified 20×20 Swiss drafting-line geometry that inherits `currentColor`
 * so the theme palette renders architectural steel-blue in light mode
 * and warm drafting brass/parchment in dark mode.
 */

function AdobeMonogram({ code }) {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect
        x="2.25"
        y="2.25"
        width="15.5"
        height="15.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <text
        x="10"
        y="13.2"
        textAnchor="middle"
        fill="currentColor"
        fontSize="8.6"
        fontWeight="600"
        fontFamily="var(--font-technical), monospace"
        letterSpacing="-0.04em"
      >
        {code}
      </text>
    </svg>
  )
}

export default function ToolLogo({ name }) {
  const key = String(name || '').trim().toLowerCase()

  switch (key) {
    case 'archicad':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.5 15.5L10 3.75L16.5 15.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.4 12.2H13.6"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M2.5 15.5H17.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.65"
          />
        </svg>
      )

    case 'revit':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5 16.5V3.5H11.2C13.6 3.5 15.2 4.9 15.2 7.1C15.2 9.1 13.8 10.4 11.4 10.7L15.6 16.5"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 10.7H11.2"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
          <path
            d="M8.5 10.7V16.5"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      )

    case 'autocad':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M4.2 16.2L9.2 3.8H10.8L15.8 16.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6.8 11.4L10 9.4L13.2 11.4"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4.2 16.2L7.2 13.8M15.8 16.2L12.8 13.8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.6"
          />
        </svg>
      )

    case 'sketchup':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.75L16.5 6.2V13.8L10 17.25L3.5 13.8V6.2L10 2.75Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 6.2L10 9.65L16.5 6.2M10 9.65V17.25"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M7 7.95L10 6.35L13 7.95"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
      )

    case 'rhino':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M3.2 13.8L4.8 8.2L9.5 6.5L13.6 7.8L15.8 4.2L16.8 9.2L15.2 13.8H3.2Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 6.5L11.2 10.6L15.2 13.8M4.8 8.2L11.2 10.6"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
            opacity="0.65"
          />
        </svg>
      )

    case 'blender':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="11.2" cy="11.2" r="4.4" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="11.2" cy="11.2" r="1.65" fill="currentColor" />
          <path
            d="M11.2 6.8L6.2 4.2M7.3 9.4L3 9.4M8.1 14.2L4.2 16.4"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </svg>
      )

    case '3ds max':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M5 4.2H14.5L9.4 9.8H14.8L5.2 16.2"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5 4.2L9.4 9.8L5.2 16.2"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.55"
          />
        </svg>
      )

    case 'v-ray':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M6.4 6.8L10 14.2L13.6 6.8"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="5.8" r="0.9" fill="currentColor" opacity="0.7" />
        </svg>
      )

    case 'enscape':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 2.75L16.75 10L10 17.25L3.25 10L10 2.75Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path
            d="M6.5 10H13.5M10 6.5L13.5 10L10 13.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
        </svg>
      )

    case 'photoshop':
      return <AdobeMonogram code="Ps" />

    case 'illustrator':
      return <AdobeMonogram code="Ai" />

    case 'indesign':
      return <AdobeMonogram code="Id" />

    case 'qgis':
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="9.2" cy="9.2" r="5.6" stroke="currentColor" strokeWidth="1.4" />
          <path
            d="M10.4 10.4L16.5 16.5M16.5 12.6V16.5H12.6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )

    case 'premiere pro':
      return <AdobeMonogram code="Pr" />

    case 'after effects':
      return <AdobeMonogram code="Ae" />

    default:
      return (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="4" y="4" width="12" height="12" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="10" cy="10" r="1.5" fill="currentColor" />
        </svg>
      )
  }
}
