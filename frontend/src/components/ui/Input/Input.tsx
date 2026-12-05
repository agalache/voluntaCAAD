import type { InputHTMLAttributes } from 'react'
import { useFormField } from '../FormField/FormFieldContext'
import styles from './Input.module.css'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  invalid?: boolean
  fullWidth?: boolean
}

export function Input({
  id,
  invalid,
  fullWidth = true,
  className,
  required,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const field = useFormField()
  const resolvedId = id ?? field?.id
  const isInvalid = invalid ?? field?.invalid ?? false
  const resolvedRequired = required ?? field?.required
  const resolvedDescribedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined
  const resolvedAriaInvalid = ariaInvalid ?? (isInvalid ? true : undefined)

  const classes = [
    styles.input,
    fullWidth ? styles.fullWidth : '',
    isInvalid ? styles.invalid : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <input
      id={resolvedId}
      className={classes}
      required={resolvedRequired}
      aria-describedby={resolvedDescribedBy}
      aria-invalid={resolvedAriaInvalid}
      {...props}
    />
  )
}
