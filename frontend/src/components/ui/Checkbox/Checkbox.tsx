import { useId, type InputHTMLAttributes } from 'react'
import { useFormField } from '../FormField/FormFieldContext'
import styles from './Checkbox.module.css'

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string
  description?: string
  invalid?: boolean
}

export function Checkbox({
  id,
  label,
  description,
  invalid,
  className,
  required,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: CheckboxProps) {
  const generatedId = useId()
  const field = useFormField()
  const resolvedId = id ?? field?.id ?? `checkbox-${generatedId}`
  const descriptionId = description ? `${resolvedId}-description` : undefined
  const isInvalid = invalid ?? field?.invalid ?? false
  const resolvedRequired = required ?? field?.required
  const resolvedDescribedBy =
    [field?.describedBy, descriptionId, ariaDescribedBy].filter(Boolean).join(' ') || undefined
  const resolvedAriaInvalid = ariaInvalid ?? (isInvalid ? true : undefined)

  const rootClassName = [styles.wrapper, isInvalid ? styles.invalid : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <label htmlFor={resolvedId} className={rootClassName}>
      <input
        id={resolvedId}
        type="checkbox"
        className={styles.input}
        required={resolvedRequired}
        aria-describedby={resolvedDescribedBy}
        aria-invalid={resolvedAriaInvalid}
        {...props}
      />
      <span className={styles.textGroup}>
        <span className={styles.label}>{label}</span>
        {description ? (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        ) : null}
      </span>
    </label>
  )
}
