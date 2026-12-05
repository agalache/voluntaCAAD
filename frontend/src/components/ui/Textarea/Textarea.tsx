import type { TextareaHTMLAttributes } from 'react'
import { useFormField } from '../FormField/FormFieldContext'
import styles from './Textarea.module.css'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
  fullWidth?: boolean
}

export function Textarea({
  id,
  invalid,
  fullWidth = true,
  rows = 4,
  className,
  required,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const field = useFormField()
  const resolvedId = id ?? field?.id
  const isInvalid = invalid ?? field?.invalid ?? false
  const resolvedRequired = required ?? field?.required
  const resolvedDescribedBy =
    [field?.describedBy, ariaDescribedBy].filter(Boolean).join(' ') || undefined
  const resolvedAriaInvalid = ariaInvalid ?? (isInvalid ? true : undefined)

  const classes = [
    styles.textarea,
    fullWidth ? styles.fullWidth : '',
    isInvalid ? styles.invalid : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <textarea
      id={resolvedId}
      rows={rows}
      className={classes}
      required={resolvedRequired}
      aria-describedby={resolvedDescribedBy}
      aria-invalid={resolvedAriaInvalid}
      {...props}
    />
  )
}
