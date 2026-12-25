'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect } from 'react'
import { ChevronLeft, ClipboardList, Phone, Scan, Shield, User, type LucideIcon } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { isCaregiver } from '@/lib/roles'
import {
  demoCareCardNumber,
  demoChild,
  demoEmergencyContacts,
  demoEmergencyPlanSteps,
  demoMedications,
  formatMedicationForEmergency,
  telHref,
} from '@/lib/demo-data'

// Filled circle with a white icon, as on the dashboard's section titles. Decorative.
function SectionIcon({ icon: Icon, tone }: { icon: LucideIcon; tone: 'care' | 'goal' }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white ${tone === 'care' ? 'bg-care' : 'bg-goal'}`}
    >
      <Icon className="h-5 w-5" strokeWidth={2.25} />
    </span>
  )
}

const tagClasses = 'text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded'

export default function EmergencyInfoPage() {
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

  const child = demoChild

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <Link
            href={isCaregiver(session.user?.role) ? '/caregiver' : '/dashboard'}
            className="inline-flex items-center gap-1 min-h-11 -ml-1 px-1 rounded-md font-medium text-primary hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
            {isCaregiver(session.user?.role) ? 'Home' : 'Health Dashboard'}
          </Link>

          <div className="mt-4 mb-6">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Emergency info</h1>
            <p className="text-muted-foreground mt-1">What a caregiver or paramedic needs to know</p>
          </div>

          <div className="space-y-6">
            {/* Child */}
            <section aria-labelledby="child-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-care shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="child-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <SectionIcon icon={Shield} tone="care" />
                  {child.name}
                </h2>
                <p className="text-muted-foreground mt-1">Age: {child.age} years • Blood Type: {child.bloodType}</p>
              </div>
              <dl className="divide-y divide-border">
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Diagnoses</dt>
                  <dd className="flex gap-2 mt-1 flex-wrap">
                    {child.diagnoses.map((diag) => (
                      <span key={diag} className={tagClasses}>{diag}</span>
                    ))}
                  </dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Allergies</dt>
                  <dd className="flex gap-2 mt-1 flex-wrap">
                    {child.allergies.length > 0
                      ? child.allergies.map((allergy) => (
                          <span key={allergy} className={tagClasses}>{allergy}</span>
                        ))
                      : <span className="text-foreground">None</span>}
                  </dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Current medications</dt>
                  <dd className="text-foreground">
                    {demoMedications.map(formatMedicationForEmergency).join('; ')}
                  </dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Care card</dt>
                  <dd className="text-foreground">{demoCareCardNumber}</dd>
                </div>
              </dl>
            </section>

            {/* Emergency plan */}
            <section aria-labelledby="plan-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="plan-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <SectionIcon icon={ClipboardList} tone="goal" />
                  Emergency plan from the doctor
                </h2>
              </div>
              <ol className="px-4 sm:px-5 py-4 space-y-3">
                {demoEmergencyPlanSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3">
                    <span aria-hidden="true" className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-sm font-semibold">
                      {idx + 1}
                    </span>
                    <span className="text-foreground pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* Call in this order */}
            <section aria-labelledby="call-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-care shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="call-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <SectionIcon icon={User} tone="care" />
                  Call in this order
                </h2>
              </div>
              <ol className="divide-y divide-border">
                {demoEmergencyContacts.map((contact, idx) => (
                  <li key={contact.name} className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{idx + 1}. {contact.name}</p>
                      <p className="text-muted-foreground">{contact.role} · {contact.phone}</p>
                    </div>
                    <a
                      href={telHref(contact.phone)}
                      aria-label={`Call ${contact.name}, ${contact.phone}`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={2.25} />
                      Call
                    </a>
                  </li>
                ))}
              </ol>
            </section>

            <div>
              <Link
                href="/emergency/full-screen"
                className="flex w-full items-center justify-center gap-2 min-h-12 px-4 py-3 rounded-xl bg-header text-header-foreground font-semibold hover:bg-header/90 transition-colors"
              >
                <Scan aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
                Show full screen for paramedics
              </Link>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                NurKin shares information. It doesn&apos;t replace calling 911.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
