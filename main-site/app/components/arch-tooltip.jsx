'use client'

import { Tooltip } from '@base-ui/react/tooltip'

export default function ArchTooltip({ label, children, side = 'bottom', sideOffset = 8 }) {
  if (!label) return children

  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner side={side} sideOffset={sideOffset}>
          <Tooltip.Popup className="arch-tooltip-popup">
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
