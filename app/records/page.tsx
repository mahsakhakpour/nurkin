'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { Heart, Pill, School, Shield, Smile, Target } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { RecordLinkRow } from '@/components/RecordLinkRow'
import { demoChild, demoMedications, demoTherapyGoals } from '@/lib/demo-data'

export default function RecordsPage() {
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

  const firstName = demoChild.name.split(' ')[0]

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <div className="mb-6">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">{firstName}&rsquo;s Records</h1>
            <p className="text-muted-foreground mt-1">Everything about {firstName}&rsquo;s care, in one place</p>
          </div>

          <nav aria-label="Records" className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
            <ul className="divide-y divide-border">
              <li><RecordLinkRow href="/records/profile" icon={Smile} tone="goal" title="Profile" subtitle="Diagnoses, blood type, allergies, care card" /></li>
              <li><RecordLinkRow href="/records/medications" icon={Pill} tone="medication" title="Medications" subtitle="Doses, schedule and pharmacy" count={demoMedications.length} /></li>
              <li><RecordLinkRow href="/records/therapy-goals" icon={Target} tone="goal" title="Therapy Goals" subtitle="Progress toward each goal" count={demoTherapyGoals.length} /></li>
              <li><RecordLinkRow href="/records/profile" icon={School} tone="appointment" title="School and Daycare" subtitle="Sample Daycare, teacher, schedule" /></li>
              <li><RecordLinkRow href="/routines" icon={Heart} tone="care" title="Routines and What Helps" subtitle="For caregivers and educators" /></li>
              <li><RecordLinkRow href="/emergency" icon={Shield} tone="emergency" title="Emergency Plan" subtitle="From the doctor, on the emergency card" /></li>
            </ul>
          </nav>
        </div>
      </main>
    </div>
  )
}
