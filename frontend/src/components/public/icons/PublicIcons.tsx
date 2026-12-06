import type { SVGProps } from 'react'

export type PublicIconProps = Omit<SVGProps<SVGSVGElement>, 'children'>

function SvgIcon({ className, ...rest }: PublicIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...rest}
    />
  )
}

export function PawIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="11" cy="4.5" r="1.5" />
      <circle cx="16.5" cy="7" r="1.5" />
      <circle cx="5.5" cy="7" r="1.5" />
      <circle cx="19" cy="12" r="1.5" />
      <path d="M12 10.5c-2.9 0-5.2 2.4-5.2 5.2 0 1.6 1.2 2.8 2.8 2.8.9 0 1.6-.4 2.4-.4s1.5.4 2.4.4c1.6 0 2.8-1.2 2.8-2.8 0-2.8-2.3-5.2-5.2-5.2Z" />
    </SvgIcon>
  )
}

export function HomeIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
      <path d="M9.5 21v-6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6" />
    </SvgIcon>
  )
}

export function CollaborationIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 12.5c-1.8-1.6-3.5-3.1-3.5-4.8A2.2 2.2 0 0 1 12 6a2.2 2.2 0 0 1 3.5 1.7c0 1.7-1.7 3.2-3.5 4.8Z" />
      <path d="M4.5 14.5h3l2 2h4.5a1.5 1.5 0 0 1 0 3H9.5l-2.5-1.5H4.5Z" />
      <path d="M19.5 14.5h-2.2l-1.8 1.5" />
    </SvgIcon>
  )
}

export function HeartIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 20s-7-4.5-8.5-9A4.8 4.8 0 0 1 12 6.5 4.8 4.8 0 0 1 20.5 11C19 15.5 12 20 12 20Z" />
    </SvgIcon>
  )
}

export function ArrowRightIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </SvgIcon>
  )
}

export function UserIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </SvgIcon>
  )
}

export function ChatHeartIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.4-4.2A7.5 7.5 0 1 1 20 11.5Z" />
      <path d="M12 14.5s-3-1.9-3-3.7a1.7 1.7 0 0 1 3-1 1.7 1.7 0 0 1 3 1c0 1.8-3 3.7-3 3.7Z" />
    </SvgIcon>
  )
}

export function MailIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </SvgIcon>
  )
}
