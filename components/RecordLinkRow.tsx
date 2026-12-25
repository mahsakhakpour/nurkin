import Link from 'next/link'
import { ChevronRight, type LucideIcon } from 'lucide-react'

// Category fills with a white icon (see the category colors in globals.css). Decorative.
const toneClasses = {
  goal: 'bg-goal',
  medication: 'bg-medication',
  appointment: 'bg-appointment',
  care: 'bg-care',
  emergency: 'bg-header',
  neutral: 'bg-muted-foreground', // #475569: white icon 7.58:1
} as const

export type IconTone = keyof typeof toneClasses

export function IconCircle({ icon: Icon, tone, size = 'md' }: { icon: LucideIcon; tone: IconTone; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
  const glyph = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-full text-white ${box} ${toneClasses[tone]}`}>
      <Icon className={glyph} strokeWidth={2.25} />
    </span>
  )
}

type RowContentProps = {
  icon: LucideIcon
  tone: IconTone
  title: string
  subtitle?: string
  count?: number
}

const rowClasses = 'flex w-full items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 text-left hover:bg-muted transition-colors'

function RowContent({ icon, tone, title, subtitle, count }: RowContentProps) {
  return (
    <>
      <IconCircle icon={icon} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-foreground">{title}</span>
        {subtitle && <span className="block text-muted-foreground">{subtitle}</span>}
      </span>
      {count !== undefined && (
        <span className="inline-flex shrink-0 items-center justify-center min-w-8 h-7 px-2 rounded-full bg-secondary text-secondary-foreground text-sm font-semibold">
          {count}
          <span className="sr-only">&nbsp;items</span>
        </span>
      )}
      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={2.25} />
    </>
  )
}

// One row of a records list: icon, title, optional subtitle and count, and an arrow. The whole row is the link.
export function RecordLinkRow({ href, ...content }: RowContentProps & { href: string }) {
  return (
    <Link href={href} className={rowClasses}>
      <RowContent {...content} />
    </Link>
  )
}

// The same row as a button, for actions that aren't a page
export function RecordButtonRow({ onClick, ...content }: RowContentProps & { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={rowClasses}>
      <RowContent {...content} />
    </button>
  )
}
