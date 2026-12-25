'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Pill, Undo2 } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle } from '@/components/RecordLinkRow'
import { AddMedicationDialog } from '@/components/AddMedicationDialog'
import { formatShortDate, formatShortMonth } from '@/lib/demo-data'
import { addMedication, undoLastChange, useMedications } from '@/lib/medication-store'

export default function MedicationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { current, past, notice } = useMedications()
  const [showAddMedication, setShowAddMedication] = useState(false)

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

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <BackLink href="/records" label="Records" />

          <div className="mt-4 mb-6 flex items-center justify-between gap-3">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Medications</h1>
            <button
              onClick={() => setShowAddMedication(true)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Add
            </button>
          </div>

          <div className="space-y-6">
            {/* Current Medications */}
            <section aria-labelledby="current-medications-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-medication shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="current-medications-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={Pill} tone="medication" size="sm" />
                  Current Medications
                </h2>
              </div>
              {current.length > 0 ? (
                <ul className="divide-y divide-border">
                  {current.map((med) => (
                    <li key={med.id} className="px-4 sm:px-5 py-3 flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground">{med.name}</p>
                        <p className="text-base text-muted-foreground mt-1">{med.dosage} • {med.frequency} • {med.purpose}</p>
                        {(med.pharmacy || med.refillDue) && (
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {med.pharmacy && (
                              <span className="text-sm font-medium bg-medication-tint text-medication-ink px-2 py-1 rounded">{med.pharmacy}</span>
                            )}
                            {med.refillDue && (
                              <span className="text-sm font-medium bg-appointment-tint text-appointment-ink px-2 py-1 rounded">Refill due {formatShortDate(med.refillDue)}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <Link
                        href={`/records/medications/edit?id=${encodeURIComponent(med.id)}`}
                        aria-label={`Edit ${med.name}`}
                        className="inline-flex shrink-0 items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70 transition-colors"
                      >
                        Edit
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 sm:px-5 py-3 text-muted-foreground">No current medications.</p>
              )}
            </section>

            {/* Past Medications */}
            <section aria-labelledby="past-medications-heading" className="bg-card rounded-xl border border-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="past-medications-heading" className="font-heading text-xl font-bold text-primary">Past Medications</h2>
              </div>
              {past.length > 0 ? (
                <ul className="divide-y divide-border">
                  {past.map((med) => (
                    <li key={med.id} className="px-4 sm:px-5 py-3">
                      <p className="font-medium text-foreground">{med.name}</p>
                      <p className="text-base text-muted-foreground mt-1">Stopped {formatShortMonth(med.stoppedDate)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 sm:px-5 py-3 text-muted-foreground">No past medications.</p>
              )}
            </section>

            {/* Change message with Undo */}
            <div role="status" aria-live="polite">
              {notice && (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-header text-header-foreground px-4 sm:px-5 py-3">
                  <p className="font-medium">{notice.message}</p>
                  <button
                    onClick={undoLastChange}
                    className="inline-flex shrink-0 items-center gap-2 min-h-11 px-2 rounded-lg font-semibold underline underline-offset-4 hover:bg-white/15 focus-visible:outline-white transition-colors"
                  >
                    <Undo2 aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
                    Undo
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {showAddMedication && (
        <AddMedicationDialog
          onAdd={(med) => {
            addMedication(med)
            setShowAddMedication(false)
          }}
          onClose={() => setShowAddMedication(false)}
        />
      )}
    </div>
  )
}
