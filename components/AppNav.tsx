'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, FileText, House, Menu, Heart, Shield, Users, type LucideIcon } from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  // The item stays active on these paths and their sub-pages
  activeOn: string[]
}

const parentItems: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: House, activeOn: ['/dashboard', '/emergency'] },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays, activeOn: ['/calendar'] },
  { href: '/records', label: 'Records', icon: FileText, activeOn: ['/records', '/routines'] },
  { href: '/care-team', label: 'Team', icon: Users, activeOn: ['/care-team'] },
  { href: '/more', label: 'More', icon: Menu, activeOn: ['/more', '/todo'] },
]

const caregiverItems: NavItem[] = [
  { href: '/caregiver', label: 'Home', icon: House, activeOn: ['/caregiver'] },
  { href: '/routines', label: 'Routines', icon: Heart, activeOn: ['/routines'] },
  { href: '/emergency', label: 'Emergency', icon: Shield, activeOn: ['/emergency'] },
]

const isActive = (item: NavItem, pathname: string) =>
  item.activeOn.some((path) => pathname === path || pathname.startsWith(`${path}/`))

// Main menu. On mobile it is a fixed bar at the bottom of the screen (globals.css adds matching
// bottom padding to the page); on wider screens the same items are a row of tabs under the header.
export function AppNav({ caregiver }: { caregiver: boolean }) {
  const pathname = usePathname()
  const items = caregiver ? caregiverItems : parentItems

  return (
    <nav
      aria-label="Main"
      data-app-nav
      className="fixed inset-x-0 bottom-0 z-40 bg-card border-t border-border pb-[env(safe-area-inset-bottom)] sm:static sm:border-t-0 sm:border-b sm:pb-0"
    >
      <ul
        className="mx-auto max-w-2xl grid px-2 sm:px-6"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = isActive(item, pathname)
          const Icon = item.icon
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-0.5 min-h-14 py-2 rounded-lg text-sm transition-colors ${
                  active ? 'text-primary font-semibold' : 'text-muted-foreground font-medium hover:text-foreground'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-flex h-8 w-14 items-center justify-center rounded-full ${active ? 'bg-secondary' : ''}`}
                >
                  <Icon className="h-6 w-6" strokeWidth={2} />
                </span>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
