import type { ReactNode, SelectHTMLAttributes } from 'react'
import { useFormField } from '../FormField/FormFieldContext'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: SelectOption[]
  placeholder?: string
  invalid?: boolean
  fullWidth?: boolean
  children?: ReactNode
}

export function Select({
  id,
  options,
  placeholder,
  invalid,
  fullWidth = true,
  className,
  required,
  children,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: SelectProps) {
  const field = useFormField()
  const resolvedId = id ?? field?.id
  const isInvalid = invalid ?? field?.invalid ?? false
  const resolvedRequired = required ?? field?.required
  const resolvedDescribedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined
  const resolvedAriaInvalid = ariaInvalid ?? (isInvalid ? true : undefined)

  const classes = [
    styles.select,
    fullWidth ? styles.fullWidth : '',
    isInvalid ? styles.invalid : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <select
      id={resolvedId}
      className={classes}
      required={resolvedRequired}
      aria-describedby={resolvedDescribedBy}
      aria-invalid={resolvedAriaInvalid}
      {...props}
    >
      {placeholder ? (
        <option value="" disabled={resolvedRequired}>
          {placeholder}
        </option>
      ) : null}
      {options
        ? options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))
        : children}
    </select>
  )
}
