'use client'

import { Select } from '@base-ui/react/select'

export default function ArchSelect({
  value,
  onValueChange,
  options,
  label,
  labelId,
  title,
  disabled = false,
  align = 'start',
  sideOffset = 6,
  className = '',
  popupClassName = '',
  triggerProps = {},
}) {
  const activeOption = options.find((option) => option.value === value)

  return (
    <Select.Root
      value={value}
      onValueChange={onValueChange}
      items={options}
      disabled={disabled}
    >
      <Select.Trigger
        {...triggerProps}
        className={`arch-select__trigger ${className}`.trim()}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : label}
        title={title}
      >
        <Select.Value className="arch-select__value">
          {activeOption?.label ?? ''}
        </Select.Value>
        <Select.Icon className="arch-select__icon" aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 4.5L6 8L9.5 4.5"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="square"
            />
          </svg>
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          className="arch-select__positioner"
          side="bottom"
          align={align}
          sideOffset={sideOffset}
          collisionPadding={12}
          alignItemWithTrigger={false}
        >
          <Select.Popup className={`arch-select__popup ${popupClassName}`.trim()}>
            <Select.List className="arch-select__list">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  data-value={option.value}
                  className="arch-select__item"
                >
                  <Select.ItemText className="arch-select__item-text">
                    {option.label}
                  </Select.ItemText>
                  <Select.ItemIndicator className="arch-select__indicator" aria-hidden="true">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2.2 6.3L4.8 8.9L9.8 3.6"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="square"
                      />
                    </svg>
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  )
}
