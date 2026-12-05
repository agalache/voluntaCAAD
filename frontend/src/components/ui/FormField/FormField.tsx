import { useId, type ReactNode } from 'react'
import { FormFieldContext } from './FormFieldContext'
import styles from './FormField.module.css'

export interface FormFieldProps {
  id?: string
  label: string
  hint?: string
  error?: string
  required?: boolean
  requiredLabel?: string
  className?: string
  children: ReactNode
}

export function FormField({
  id,
  label,
  hint,
  error,
  required = false,
  requiredLabel = '*',
  className,
  children,
}: FormFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? `field-${generatedId}`
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const rootClassName = [styles.field, className].filter(Boolean).join(' ')

  return (
    <FormFieldContext.Provider
      value={{
        id: fieldId,
        describedBy,
        invalid: Boolean(error),
        required,
      }}
    >
      <div className={rootClassName}>
        <label htmlFor={fieldId} className={styles.label}>
          <span>{label}</span>
          {required ? (
            <span className={styles.requiredMark} aria-hidden="true">
              {requiredLabel}
            </span>
          ) : null}
        </label>

        <div className={styles.control}>{children}</div>

        {hint ? (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        ) : null}

        {error ? (
          <p id={errorId} className={styles.error} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </FormFieldContext.Provider>
  )
}
