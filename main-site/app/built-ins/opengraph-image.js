import { createSocialImage, socialImageSize } from '@/lib/social-image'

export const alt = 'Built-ins — Ferramentas computacionais autorais | Fernando Braga'
export const size = socialImageSize
export const contentType = 'image/png'

export default function BuiltInsOpenGraphImage() {
  return createSocialImage({
    eyebrow: '04 · Built-ins',
    title: 'Built-ins.',
    detail: 'Ferramentas computacionais autorais entre arquitetura, geometria e fabricação digital.',
  })
}
