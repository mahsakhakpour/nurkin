'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { medicationFrequencyChoices, type Medication } from '@/lib/demo-data'
import { clearNotice, saveMedication, stopMedication, useMedications } from '@/lib/medication-store'

const inputClasses = 'w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring'
const labelClasses = 'block text-sm font-medium text-foreground mb-1'

function EditMedicationForm({ medication }: { medication: Medication }) {
  const router = useRouter()
  const [form, setForm] = useState({
    name: medication.name,
    dosage: medication.dosage,
    frequency: medication.frequency,
    purpose: medication.purpose,
    pharmacy: medication.pharmacy ?? '',
    prescribedBy: medication.prescribedBy ?? '',
  })

  // Keep a frequency that isn't one of the chips (for example from the Add dialog) as its own chip
  const frequencyChoices = medicationFrequencyChoices.includes(medication.frequency)
    ? medicationFrequencyChoices
    : [...medicationFrequencyChoices, medication.frequency]

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    saveMedication({
      ...medication,
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      frequency: form.frequency,
      purpose: form.purpose.trim(),
      pharmacy: form.pharmacy.trim() || undefined,
      prescribedBy: form.prescribedBy.trim() || undefined,
    })
    router.push('/records/medications')
  }

  const handleStop = () => {
    stopMedication(medication.id)
    router.push('/records/medications')
  }

  return (
    <form onSubmit={handleSave}>
      <div className="bg-card rounded-xl border border-border border-t-4 border-t-medication shadow-card p-4 sm:p-5 space-y-4">
        <div>
          <label htmlFor="edit-medication-name" className={labelClasses}>Medication Name</label>
          <input
            id="edit-medication-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="edit-medication-dosage" className={labelClasses}>Dosage</label>
          <input
            id="edit-medication-dosage"
            type="text"
            required
            value={form.dosage}
            onChange={(e) => setForm({ ...form, dosage: e.target.value })}
            className={inputClasses}
          />
        </div>
        <fieldset>
          <legend className={labelClasses}>Frequency</legend>
          <div className="flex gap-2 flex-wrap">
            {frequencyChoices.map((choice) => (
              <label key={choice} className="cursor-pointer">
                <input
                  type="radio"
                  name="frequency"
                  value={choice}
                  checked={form.frequency === choice}
                  onChange={() => setForm({ ...form, frequency: choice })}
                  className="peer sr-only"
                />
                <span className="inline-flex items-center min-h-11 px-4 rounded-full border border-input bg-card text-foreground font-medium transition-colors hover:bg-secondary peer-checked:bg-primary peer-checked:border-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                  {choice}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="edit-medication-purpose" className={labelClasses}>Purpose</label>
          <input
            id="edit-medication-purpose"
            type="text"
            required
            value={form.purpose}
            onChange={(e) => setForm({ ...form, purpose: e.target.value })}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="edit-medication-pharmacy" className={labelClasses}>Pharmacy</label>
          <input
            id="edit-medication-pharmacy"
            type="text"
            value={form.pharmacy}
            onChange={(e) => setForm({ ...form, pharmacy: e.target.value })}
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="edit-medication-prescribed-by" className={labelClasses}>Prescribed by</label>
          <input
            id="edit-medication-prescribed-by"
            type="text"
            value={form.prescribedBy}
            onChange={(e) => setForm({ ...form, prescribedBy: e.target.value })}
            className={inputClasses}
          />
        </div>
      </div>

      <div className="mt-6 space-y-3">
        <button type="submit" className="w-full min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          Save Changes
        </button>
        <button type="button" onClick={handleStop} className="w-full min-h-11 px-4 py-3 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70 transition-colors">
          Stop This Medication
        </button>
        <p className="pt-1 text-center text-sm text-muted-foreground">Stopped medications move to Past Medications.</p>
      </div>
    </form>
  )
}

// Reads ?id= from the URL. Without an id, the first current medication is edited.
function EditMedicationContent() {
  const searchParams = useSearchParams()
  const { current } = useMedications()
  const id = searchParams.get('id')
  const medication = id ? current.find((med) => med.id === id) : current[0]

  if (!medication) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-card p-4 sm:p-5">
        <p className="text-foreground">This medication isn&apos;t in the current list.</p>
        <p className="text-muted-foreground mt-1">Go back to Medications to choose one to edit.</p>
      </div>
    )
  }

  return <EditMedicationForm key={medication.id} medication={medication} />
}

export default function EditMedicationPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // A new edit replaces the last change message on the Medications page
  useEffect(() => {
    clearNotice()
  }, [])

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
          <BackLink href="/records/medications" label="Medications" />

          <h1 className="mt-4 mb-6 font-heading text-[1.75rem] leading-tight font-bold text-primary">Edit Medication</h1>

          <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
            <EditMedicationContent />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
