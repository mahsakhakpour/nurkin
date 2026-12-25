'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { IconCircle } from '@/components/RecordLinkRow'
import { toDateInputValue, type Appointment } from '@/lib/demo-data'
import { appointmentDateTime } from '@/lib/appointments'
import { useAppointments } from '@/lib/appointment-store'

const weekdays = [
  { short: 'S', long: 'Sunday' },
  { short: 'M', long: 'Monday' },
  { short: 'T', long: 'Tuesday' },
  { short: 'W', long: 'Wednesday' },
  { short: 'T', long: 'Thursday' },
  { short: 'F', long: 'Friday' },
  { short: 'S', long: 'Saturday' },
]

// Weeks of the month as rows of 7 cells (null before the 1st and after the last day)
const monthWeeks = (year: number, month: number) => {
  const firstWeekday = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)
  const weeks: (number | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

// e.g. "Tue Dec 29" (the year is added when it isn't the current year) and "10:00 AM"
const formatDay = (when: Date) =>
  when
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...(when.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
    })
    .replace(/,/g, '')
const formatClock = (when: Date) => when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

function AppointmentList({ appointments, emptyText }: { appointments: Appointment[]; emptyText: string }) {
  if (appointments.length === 0) {
    return <p className="px-4 sm:px-5 py-3 text-muted-foreground">{emptyText}</p>
  }
  return (
    <ul className="divide-y divide-border">
      {appointments.map((apt) => {
        const when = appointmentDateTime(apt.date, apt.time)
        return (
          <li key={apt.id} className="px-4 sm:px-5 py-3 flex justify-between items-start gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{apt.type}</p>
              <p className="text-base text-muted-foreground mt-1">
                with {apt.provider}
                {apt.location && <> · {apt.location}</>}
              </p>
            </div>
            <time dateTime={`${apt.date}T${apt.time}`} className="shrink-0 text-right font-semibold text-foreground">
              <span className="block">{formatDay(when)}</span>
              <span className="block">{formatClock(when)}</span>
            </time>
          </li>
        )
      })}
    </ul>
  )
}

const tabs = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'history', label: 'History' },
] as const
type TabId = (typeof tabs)[number]['id']

export default function CalendarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const appointments = useAppointments()
  const [activeTab, setActiveTab] = useState<TabId>('upcoming')
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({ upcoming: null, history: null })

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const monthTitle = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const todayValue = toDateInputValue(today)
  const appointmentDates = new Set(appointments.map((apt) => apt.date))

  const now = today.getTime()
  const byTime = (a: Appointment, b: Appointment) =>
    `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`)
  const upcoming = appointments.filter((apt) => appointmentDateTime(apt.date, apt.time).getTime() >= now).sort(byTime)
  const history = appointments.filter((apt) => appointmentDateTime(apt.date, apt.time).getTime() < now).sort((a, b) => byTime(b, a))

  // Arrow keys move between the tabs
  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const index = tabs.findIndex((tab) => tab.id === activeTab)
    const next =
      e.key === 'Home' ? 0
      : e.key === 'End' ? tabs.length - 1
      : (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    setActiveTab(tabs[next].id)
    tabRefs.current[tabs[next].id]?.focus()
  }

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">{monthTitle}</h1>
            <Link
              href="/calendar/new"
              className="inline-flex shrink-0 items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Schedule
            </Link>
          </div>

          <div className="space-y-6">
            {/* Month grid */}
            <div className="bg-card rounded-xl border border-border shadow-card p-3 sm:p-5">
              <table className="w-full table-fixed border-collapse text-center">
                <caption className="sr-only">{monthTitle}. Days with an appointment are marked.</caption>
                <thead>
                  <tr>
                    {weekdays.map((day) => (
                      <th key={day.long} scope="col" abbr={day.long} className="pb-2 text-sm font-semibold text-muted-foreground">
                        <span aria-hidden="true">{day.short}</span>
                        <span className="sr-only">{day.long}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {monthWeeks(year, month).map((week, weekIdx) => (
                    <tr key={weekIdx}>
                      {week.map((day, dayIdx) => {
                        if (day === null) return <td key={dayIdx} />
                        const value = toDateInputValue(new Date(year, month, day))
                        const isToday = value === todayValue
                        const hasAppointment = appointmentDates.has(value)
                        return (
                          <td key={dayIdx} className="py-1">
                            <span
                              aria-current={isToday ? 'date' : undefined}
                              className={`relative mx-auto flex h-11 w-11 flex-col items-center justify-center rounded-full ${
                                isToday ? 'bg-primary text-primary-foreground font-bold' : hasAppointment ? 'font-bold text-foreground' : 'text-foreground'
                              }`}
                            >
                              {day}
                              {hasAppointment && (
                                <span aria-hidden="true" className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${isToday ? 'bg-white' : 'bg-appointment'}`}></span>
                              )}
                              {isToday && <span className="sr-only">, today</span>}
                              {hasAppointment && <span className="sr-only">, has an appointment</span>}
                            </span>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tabs */}
            <div role="tablist" aria-label="Appointments" className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
              {tabs.map((tab) => {
                const selected = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    ref={(el) => { tabRefs.current[tab.id] = el }}
                    id={`tab-${tab.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={handleTabKeyDown}
                    className={`min-h-11 rounded-lg px-4 font-medium transition-colors ${
                      selected ? 'bg-card text-foreground font-semibold shadow-sm' : 'text-secondary-foreground hover:bg-card/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <section
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card"
            >
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={CalendarDays} tone="appointment" size="sm" />
                  {activeTab === 'upcoming' ? 'Upcoming Appointments' : 'Past Appointments'}
                </h2>
              </div>
              {activeTab === 'upcoming' ? (
                <AppointmentList appointments={upcoming} emptyText="No upcoming appointments." />
              ) : (
                <AppointmentList appointments={history} emptyText="No past appointments." />
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
