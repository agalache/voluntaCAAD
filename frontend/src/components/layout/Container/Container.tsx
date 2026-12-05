import type { HTMLAttributes, ReactNode } from 'react'
import styles from './Container.module.css'

export type ContainerVariant = 'public' | 'reading' | 'fluid'
export type ContainerElement = 'div' | 'section' | 'article'

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  variant?: ContainerVariant
  as?: ContainerElement
  children: ReactNode
}

export function Container({
  variant = 'public',
  as: Component = 'div',
  className,
  children,
  ...rest
}: ContainerProps) {
  const classes = [styles.container, styles[variant], className]
    .filter(Boolean)
    .join(' ')

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  )
}
