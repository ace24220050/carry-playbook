import { Link } from '../lib/router'

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="40" height="40" rx="12" fill="#173D32" />
      <path
        d="M11.5 25.8c1.6 3.5 5.1 5.8 9.2 5.8 5.6 0 10.1-4.5 10.1-10.1 0-4.8-3.3-8.8-7.8-9.9"
        fill="none"
        stroke="#F8F2E7"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="m23.3 8.5 2.8 3.4-3.8 2.4"
        fill="none"
        stroke="#F8F2E7"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10.6" cy="28.6" r="2.2" fill="#E8613C" />
    </svg>
  )
}

type LogoProps = {
  to?: string
  tone?: 'dark' | 'light'
  compact?: boolean
  className?: string
}

export function Logo({
  to = '/',
  tone = 'dark',
  compact = false,
  className = '',
}: LogoProps) {
  return (
    <Link
      to={to}
      className={`logo logo--${tone} ${className}`.trim()}
      aria-label="Carry home"
    >
      <BrandMark size={36} />
      {!compact && <span className="logo-word">Carry</span>}
    </Link>
  )
}
