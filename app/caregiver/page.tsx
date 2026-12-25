'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect } from 'react'
import { CalendarDays, ChevronRight, Eye, Heart, Lock, Shield } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { IconCircle, RecordLinkRow } from '@/components/RecordLinkRow'
import {
  demoChild,
  demoEmergencyContacts,
  demoNotShared,
  demoRoutinesSummary,
  demoTodayWithChild,
} from '@/lib/demo-data'
import { appointmentDateTime, formatClock, formatDay } from '@/lib/appointments'
import { useAppointments } from '@/lib/appointment-store'

const tagClasses = 'text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded'

export default function CaregiverHomePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const appointments = useAppointments()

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

  const childFirstName = demoChild.name.split(' ')[0]
  const caregiverName = session.user?.name ?? 'there'
  const parentFirstName = (demoEmergencyContacts.find((contact) => contact.role === 'Parent')?.name ?? 'the parent').split(' ')[0]

  const now = new Date().getTime()
  const nextAppointment = appointments
    .filter((apt) => appointmentDateTime(apt.date, apt.time).getTime() >= now)
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))[0]
  const scheduleText = nextAppointment
    ? (() => {
        const when = appointmentDateTime(nextAppointment.date, nextAppointment.time)
        return `${nextAppointment.type}, ${formatDay(when)} at ${formatClock(when)}`
      })()
    : 'No upcoming appointments'

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Hi {caregiverName}</h1>
            <p className="text-muted-foreground mt-1">What {parentFirstName} has shared with you</p>
          </div>

          {/* Emergency info */}
          <Link
            href="/emergency"
            className="mb-6 flex items-center gap-3 sm:gap-4 rounded-xl bg-emergency text-emergency-foreground px-4 sm:px-5 py-4 shadow-card hover:bg-emergency/90 transition-colors"
          >
            <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-care-tint text-care">
              <Shield className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-semibold leading-snug">{childFirstName}&rsquo;s emergency info</span>
              <span className="block text-sm text-emergency-foreground/90">Emergency plan and contacts</span>
            </span>
            <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={2.25} />
          </Link>

          <div className="space-y-6">
            {/* Today */}
            <section aria-labelledby="today-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="today-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={CalendarDays} tone="appointment" size="sm" />
                  Today with {childFirstName}
                </h2>
              </div>
              <ul className="divide-y divide-border">
                {demoTodayWithChild.map((item) => (
                  <li key={item.id} className="px-4 sm:px-5 py-3">
                    <p className="font-semibold text-foreground">{item.title}</p>
                    <p className="text-muted-foreground mt-1">{item.detail}</p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Shared with You */}
            <section aria-labelledby="shared-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-medication shadow-card overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="shared-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={Eye} tone="medication" size="sm" />
                  Shared with You
                </h2>
              </div>
              <ul className="divide-y divide-border">
                <li>
                  <RecordLinkRow href="/routines" icon={Heart} tone="care" title="Routines and What Helps" subtitle={demoRoutinesSummary} />
                </li>
                <li className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4">
                  <IconCircle icon={CalendarDays} tone="appointment" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-foreground">Schedule</span>
                    <span className="block text-muted-foreground">{scheduleText}</span>
                  </span>
                </li>
                <li className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4">
                  <IconCircle icon={Shield} tone="care" />
                  <span className="min-w-0 flex-1 font-semibold text-foreground">Allergies</span>
                  <span className="flex gap-2 flex-wrap justify-end">
                    {demoChild.allergies.length > 0
                      ? demoChild.allergies.map((allergy) => <span key={allergy} className={tagClasses}>{allergy}</span>)
                      : <span className="text-muted-foreground">None</span>}
                  </span>
                </li>
              </ul>
            </section>

            {/* Not Shared */}
            <section aria-labelledby="not-shared-heading" className="bg-card rounded-xl border border-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="not-shared-heading" className="font-heading text-xl font-bold text-primary">Not Shared</h2>
              </div>
              <ul className="divide-y divide-border">
                {demoNotShared.map((item) => (
                  <li key={item} className="flex items-center gap-3 px-4 sm:px-5 py-3 text-muted-foreground">
                    <Lock aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={2.25} />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
