'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CalendarDays, ChevronLeft, School, Smile, Target } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { EditChildProfileDialog } from '@/components/EditChildProfileDialog'
import { IconCircle, RecordLinkRow } from '@/components/RecordLinkRow'
import {
  demoCareAndSchool,
  demoCareCardNumber,
  demoChild,
  demoTherapyPrograms,
  formatBirthMonth,
  type ChildData,
} from '@/lib/demo-data'

const tagClasses = 'text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded'

export default function ChildProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [child, setChild] = useState<ChildData>(demoChild)
  const [showEditProfile, setShowEditProfile] = useState(false)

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

  const programsSubtitle = demoTherapyPrograms
    .map((program, idx) => (idx === 0 ? program : program.toLowerCase()))
    .join(' and ')

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 min-h-11 -ml-1 px-1 rounded-md font-medium text-primary hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
            Health Dashboard
          </Link>

          <div className="mt-4 mb-6 flex items-center justify-between gap-3">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Child&rsquo;s Profile</h1>
            <button
              onClick={() => setShowEditProfile(true)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Edit
            </button>
          </div>

          <div className="space-y-6">
            {/* Child */}
            <section aria-labelledby="child-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center gap-3">
                <IconCircle icon={Smile} tone="goal" />
                <div>
                  <h2 id="child-heading" className="font-heading text-xl font-bold text-foreground">{child.name}</h2>
                  <p className="text-muted-foreground">Born {formatBirthMonth(child.birthDate)} · Age {child.age}</p>
                </div>
              </div>
              <dl className="divide-y divide-border">
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Diagnoses</dt>
                  <dd className="flex gap-2 mt-1 flex-wrap">
                    {child.diagnoses.map((diag, idx) => (
                      <span key={idx} className={tagClasses}>{diag}</span>
                    ))}
                  </dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Blood type</dt>
                  <dd className="text-foreground">{child.bloodType}</dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Allergies</dt>
                  <dd className="flex gap-2 mt-1 flex-wrap">
                    {child.allergies.length > 0
                      ? child.allergies.map((allergy, idx) => (
                          <span key={idx} className={tagClasses}>{allergy}</span>
                        ))
                      : <span className="text-foreground">None</span>}
                  </dd>
                </div>
                <div className="px-4 sm:px-5 py-3">
                  <dt className="text-sm font-semibold text-muted-foreground">Care card</dt>
                  <dd className="text-foreground">{demoCareCardNumber}</dd>
                </div>
              </dl>
            </section>

            {/* Care and School */}
            <section aria-labelledby="care-school-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="care-school-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={School} tone="appointment" size="sm" />
                  Care and School
                </h2>
              </div>
              <dl className="divide-y divide-border">
                {demoCareAndSchool.map((item) => (
                  <div key={item.label} className="px-4 sm:px-5 py-3">
                    <dt className="text-sm font-semibold text-muted-foreground">{item.label}</dt>
                    <dd className="text-foreground">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Programs */}
            <section aria-labelledby="programs-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-medication shadow-card overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="programs-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={Target} tone="medication" size="sm" />
                  Programs
                </h2>
              </div>
              <ul className="divide-y divide-border">
                <li><RecordLinkRow href="/records/therapy-goals" icon={Target} tone="goal" title="Therapy programs" subtitle={programsSubtitle} count={demoTherapyPrograms.length} /></li>
                <li><RecordLinkRow href="/calendar" icon={CalendarDays} tone="appointment" title="Weekly schedule" subtitle="Appointments and routines" /></li>
              </ul>
            </section>
          </div>
        </div>
      </main>

      {showEditProfile && (
        <EditChildProfileDialog
          child={child}
          onSave={(updated) => {
            setChild(updated)
            setShowEditProfile(false)
          }}
          onClose={() => setShowEditProfile(false)}
        />
      )}
    </div>
  )
}
