'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect } from 'react'
import {
  demoCareCardNumber,
  demoChild,
  demoEmergencyContacts,
  demoMedications,
  formatMedicationForEmergency,
} from '@/lib/demo-data'

// Full-screen emergency card to show paramedics: a dark #2D2452 panel on the light #F4F2F9 page.
// On the panel, white text 14.13:1, lavender labels 11.4:1, pink heading 12.5:1.
export default function EmergencyFullScreenPage() {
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
  const parent = demoEmergencyContacts.find((contact) => contact.role === 'Parent')

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: 'Diagnoses', value: child.diagnoses.join(', ') },
    {
      label: 'Allergies',
      value: child.allergies.length > 0 ? (
        <span className="flex gap-2 flex-wrap">
          {child.allergies.map((allergy) => (
            <span key={allergy} className="bg-allergy-tint text-allergy-ink px-3 py-1 rounded-md">{allergy}</span>
          ))}
        </span>
      ) : 'None',
    },
    { label: 'Current medications', value: demoMedications.map(formatMedicationForEmergency).join('; ') },
    { label: 'Care card', value: demoCareCardNumber },
    ...(parent ? [{ label: 'Parent', value: `${parent.name}, ${parent.phone}` }] : []),
  ]

  return (
    <main className="min-h-screen bg-[#E9E4F7] flex items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
      <div className="w-full max-w-[640px] rounded-[16px] border-2 border-[#E9E4F7] bg-header text-header-foreground p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <p className="pt-3 text-sm sm:text-[18px] font-semibold uppercase tracking-widest text-care-tint">Emergency information</p>
          <Link
            href="/emergency"
            className="inline-flex shrink-0 items-center justify-center min-h-11 px-4 rounded-lg border-2 border-white font-semibold hover:bg-white/15 focus-visible:outline-white transition-colors"
          >
            Close
          </Link>
        </div>

        <h1 className="mt-2 font-heading text-5xl sm:text-[48px] leading-tight font-bold">{child.name}</h1>
        <p className="mt-1 text-lg sm:text-[22px] text-secondary">Age {child.age} · Blood type {child.bloodType}</p>

        <dl className="mt-4 divide-y divide-white/25 border-t border-white/25">
          {rows.map((row) => (
            <div key={row.label} className="py-4">
              <dt className="text-sm sm:text-[18px] font-semibold text-secondary">{row.label}</dt>
              <dd className="mt-1 text-2xl sm:text-[26px] font-bold leading-snug">{row.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8">
          <span className="block rounded-xl bg-white px-4 py-4 text-center text-xl sm:text-[26px] font-bold text-care">
            In an emergency, call 911 first
          </span>
        </p>
      </div>
    </main>
  )
}
