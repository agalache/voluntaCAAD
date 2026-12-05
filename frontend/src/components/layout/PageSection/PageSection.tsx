import type { HTMLAttributes, ReactNode } from 'react'
import { Container, type ContainerVariant } from '../Container/Container'
import styles from './PageSection.module.css'

export type PageSectionBackground = 'default' | 'surface' | 'subtle' | 'accent'
export type PageSectionSpacing = 'compact' | 'normal' | 'generous'
export type PageSectionElement = 'section' | 'div'

export interface PageSectionProps extends HTMLAttributes<HTMLElement> {
  background?: PageSectionBackground
  spacing?: PageSectionSpacing
  container?: ContainerVariant | 'none'
  as?: PageSectionElement
  children: ReactNode
}

export function PageSection({
  background = 'default',
  spacing = 'normal',
  container = 'public',
  as: Component = 'section',
  className,
  children,
  ...rest
}: PageSectionProps) {
  const classes = [
    styles.section,
    styles[`bg-${background}`],
    styles[`spacing-${spacing}`],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Component className={classes} {...rest}>
      {container === 'none' ? children : <Container variant={container}>{children}</Container>}
    </Component>
  )
}
