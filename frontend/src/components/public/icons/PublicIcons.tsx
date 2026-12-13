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

export function VeterinaryIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 3 5 6v5.5c0 4.6 3 8.5 7 9.5 4-1 7-4.9 7-9.5V6l-7-3Z" />
      <path d="M12 9v6" />
      <path d="M9 12h6" />
    </SvgIcon>
  )
}

export function BankTransferIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 10 12 4l9 6H3Z" />
      <path d="M5 10v7" />
      <path d="M9.5 10v7" />
      <path d="M14.5 10v7" />
      <path d="M19 10v7" />
      <path d="M3 20h18" />
    </SvgIcon>
  )
}

export function CopyIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </SvgIcon>
  )
}

export function CheckIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </SvgIcon>
  )
}

export function ExternalLinkIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M14 4h6v6" />
      <path d="M10 14 20 4" />
      <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </SvgIcon>
  )
}

export function BlanketIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5 10.5 8 7.5h8l3 3H5Z" />
      <path d="M5 13.5h14" />
      <path d="M5 16.5h14" />
    </SvgIcon>
  )
}

export function FoodBowlIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M7 4v6a2.5 2.5 0 0 0 5 0V4" />
      <path d="M9.5 4v16" />
      <path d="M16.5 4c-1.8 0-3 2.2-3 5.5V14h3v6" />
      <path d="M16.5 4v16" />
    </SvgIcon>
  )
}

export function ToyBallIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M8.5 13.5 13.5 8.5a2.1 2.1 0 1 1 2.2-3.2 2.1 2.1 0 1 1 3.2 2.2l-5 5a2.1 2.1 0 1 1-2.2 3.2 2.1 2.1 0 1 1-3.2-2.2Z" />
    </SvgIcon>
  )
}

export function BoxIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
      <path d="M4 7.5 12 12l8-4.5" />
      <path d="M12 12v9" />
    </SvgIcon>
  )
}

export function MapPinIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10.5" r="2.3" />
    </SvgIcon>
  )
}

export function ChevronDownIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </SvgIcon>
  )
}

export function CalendarIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4" />
      <path d="M8 3v4" />
      <path d="M3 10h18" />
    </SvgIcon>
  )
}

export function DogIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M8 6.5c-2.2 0-4 1.8-4 4.2 0 1.4.7 2.5 1.8 3" />
      <path d="M16 6.5c2.2 0 4 1.8 4 4.2 0 1.4-.7 2.5-1.8 3" />
      <path d="M6.2 9.5A6 6 0 0 1 12 6a6 6 0 0 1 5.8 3.5c.5 1.4.7 2.8.7 4 0 3.2-2.6 5.5-6.5 5.5S5.5 16.7 5.5 13.5c0-1.2.2-2.6.7-4Z" />
      <circle cx="9.8" cy="12" r="0.8" fill="currentColor" />
      <circle cx="14.2" cy="12" r="0.8" fill="currentColor" />
      <path d="M11 14.8h2l-1 1.2-1-1.2Z" />
    </SvgIcon>
  )
}

export function CatIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M5.5 13c0-1.6.3-3 .9-4.2L5 4.5l4.2 2A7 7 0 0 1 12 6c1 0 2 .2 2.8.5l4.2-2-1.4 4.3c.6 1.2.9 2.6.9 4.2 0 3.4-2.8 6-6.5 6S5.5 16.4 5.5 13Z" />
      <circle cx="9.8" cy="12.5" r="0.8" fill="currentColor" />
      <circle cx="14.2" cy="12.5" r="0.8" fill="currentColor" />
      <path d="M11.2 15.2h1.6L12 16.2l-.8-1Z" />
    </SvgIcon>
  )
}

export function SunriseIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 4v3" />
      <path d="m6.3 7.8 2.1 2.1" />
      <path d="m17.7 7.8-2.1 2.1" />
      <path d="M7 16a5 5 0 0 1 10 0" />
      <path d="M3 16h18" />
      <path d="M6 20h12" />
    </SvgIcon>
  )
}

export function SunsetIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 4v5" />
      <path d="m9.5 6.5 2.5 2.5 2.5-2.5" />
      <path d="m5.6 10.2 1.8 1.8" />
      <path d="m18.4 10.2-1.8 1.8" />
      <path d="M7 17a5 5 0 0 1 10 0" />
      <path d="M3 17h18" />
      <path d="M6 20.5h12" />
    </SvgIcon>
  )
}

export function SunIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.2" />
      <path d="M12 19.3v2.2" />
      <path d="m5.3 5.3 1.6 1.6" />
      <path d="m17.1 17.1 1.6 1.6" />
      <path d="M2.5 12h2.2" />
      <path d="M19.3 12h2.2" />
      <path d="m5.3 18.7 1.6-1.6" />
      <path d="m17.1 6.9 1.6-1.6" />
    </SvgIcon>
  )
}

export function CalendarOffIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M4.2 4.2A2 2 0 0 0 3 6v13a2 2 0 0 0 2 2h13a2 2 0 0 0 1.8-1.2" />
      <path d="M21 15V6a2 2 0 0 0-2-2H9" />
      <path d="M16 2.5v3" />
      <path d="M3 10h7" />
      <path d="M14 10h7" />
      <path d="m3 3 18 18" />
    </SvgIcon>
  )
}

export function ClockIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </SvgIcon>
  )
}

export function FamilyIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <circle cx="8" cy="7" r="2.5" />
      <circle cx="17" cy="9" r="2" />
      <path d="M3.5 19v-2.5A4.5 4.5 0 0 1 8 12a4.5 4.5 0 0 1 4.5 4.5V19" />
      <path d="M14.5 19v-1.8a3.5 3.5 0 0 1 3.5-3.5 3.5 3.5 0 0 1 2.5 1" />
    </SvgIcon>
  )
}

export function FolderIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.4l2 2H19.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" />
    </SvgIcon>
  )
}

export function DocumentIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
      <path d="M9 13h6" />
      <path d="M9 17h4" />
    </SvgIcon>
  )
}

export function DownloadIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <path d="M12 4v11" />
      <path d="m7.5 10.5 4.5 4.5 4.5-4.5" />
      <path d="M4 19h16" />
    </SvgIcon>
  )
}

export function LockIcon(props: PublicIconProps) {
  return (
    <SvgIcon {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </SvgIcon>
  )
}

export function InstagramIcon(props: PublicIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FacebookIcon(props: PublicIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M13.6 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.4H7.4v3.2h2.8V21h3.4Z" />
    </svg>
  )
}

export function WhatsAppIcon(props: PublicIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M12.04 2a9.9 9.9 0 0 0-8.52 14.96L2.2 21.8l4.96-1.3A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.94.77.79-2.87-.2-.3A8.2 8.2 0 1 1 12.04 20.1Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.22-.09-.39-.13-.55.12-.17.25-.64.8-.78.97-.15.16-.29.19-.54.06a6.7 6.7 0 0 1-1.98-1.22 7.4 7.4 0 0 1-1.37-1.7c-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.17 0-.44.06-.66.3-.23.25-.87.85-.87 2.07s.89 2.4 1.01 2.57c.13.16 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  )
}
