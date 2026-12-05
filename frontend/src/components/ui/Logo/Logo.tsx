import logoCompact from '../../../assets/logo/logo-compact.png'
import logoFull from '../../../assets/logo/logo-full.png'
import logoIcon from '../../../assets/logo/logo-icon.png'
import styles from './Logo.module.css'

export type LogoVariant = 'full' | 'compact' | 'icon'
export type LogoSize = 'sm' | 'md' | 'lg' | 'xl'

export interface LogoProps {
  variant?: LogoVariant
  size?: LogoSize
  decorative?: boolean
  alt?: string
  className?: string
}

const SIZE_PX: Record<LogoSize, number> = {
  sm: 32,
  md: 48,
  lg: 72,
  xl: 140,
}

function resolveLogoSrc(variant: LogoVariant, size: LogoSize): string {
  if (variant === 'icon' || size === 'sm') {
    return logoIcon
  }
  if (variant === 'full' && (size === 'lg' || size === 'xl')) {
    return logoFull
  }
  return logoCompact
}

export function Logo({
  variant = 'compact',
  size = 'md',
  decorative = false,
  alt = 'VoluntaCAAD',
  className,
}: LogoProps) {
  const px = SIZE_PX[size]
  const src = resolveLogoSrc(variant, size)
  const classes = className ? `${styles.logo} ${className}` : styles.logo

  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? true : undefined}
      width={px}
      height={px}
      className={classes}
    />
  )
}
