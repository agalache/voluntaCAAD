import { createContext, useContext } from 'react'

export interface FormFieldContextValue {
  id: string
  describedBy?: string
  invalid: boolean
  required: boolean
}

export const FormFieldContext = createContext<FormFieldContextValue | null>(null)

export function useFormField(): FormFieldContextValue | null {
  return useContext(FormFieldContext)
}
