'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Check, Clock, Heart, X, type LucideIcon } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle, type IconTone } from '@/components/RecordLinkRow'
import {
  demoDailyRoutine,
  demoRoutinesUpdated,
  demoThingsToAvoid,
  demoWhatHelps,
} from '@/lib/demo-data'
import { isCaregiver } from '@/lib/roles'

function MarkedList({
  id,
  title,
  icon,
  tone,
  borderClass,
  markIcon: Mark,
  markClass,
  markLabel,
  items,
}: {
  id: string
  title: string
  icon: LucideIcon
  tone: IconTone
  borderClass: string
  markIcon: LucideIcon
  markClass: string
  markLabel: string
  items: string[]
}) {
  return (
    <section aria-labelledby={id} className={`bg-card rounded-xl border border-border border-t-4 ${borderClass} shadow-card`}>
      <div className="px-4 sm:px-5 py-3 border-b border-border">
        <h2 id={id} className="font-heading text-xl font-bold text-primary flex items-center gap-2">
          <IconCircle icon={icon} tone={tone} size="sm" />
          {title}
        </h2>
      </div>
      <ul className="px-4 sm:px-5 py-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Mark aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${markClass}`} strokeWidth={2.5} />
            <span className="text-foreground">
              <span className="sr-only">{markLabel}: </span>
              {item}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function RoutinesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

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

  const caregiver = isCaregiver(session.user?.role)

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          {caregiver ? <BackLink href="/caregiver" label="Home" /> : <BackLink href="/records" label="Records" />}

          <h1 className="mt-4 mb-6 font-heading text-[1.75rem] leading-tight font-bold text-primary">Routines and What Helps</h1>

          <div className="space-y-6">
            {/* Daily Routine */}
            <section aria-labelledby="daily-routine-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="daily-routine-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={Clock} tone="appointment" size="sm" />
                  Daily Routine
                </h2>
              </div>
              <dl className="divide-y divide-border">
                {demoDailyRoutine.map((step) => (
                  <div key={step.time} className="flex gap-4 px-4 sm:px-5 py-3">
                    <dt className="w-24 shrink-0 font-semibold text-foreground">{step.time}</dt>
                    <dd className="text-foreground">{step.activity}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <MarkedList
              id="what-helps-heading"
              title="What Helps"
              icon={Heart}
              tone="medication"
              borderClass="border-t-medication"
              markIcon={Check}
              markClass="text-medication"
              markLabel="Helps"
              items={demoWhatHelps}
            />

            <MarkedList
              id="avoid-heading"
              title="Things to Avoid"
              icon={X}
              tone="care"
              borderClass="border-t-care"
              markIcon={X}
              markClass="text-care"
              markLabel="Avoid"
              items={demoThingsToAvoid}
            />
          </div>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Last updated by {demoRoutinesUpdated.by} {demoRoutinesUpdated.when}
          </p>
        </div>
      </main>
    </div>
  )
}
