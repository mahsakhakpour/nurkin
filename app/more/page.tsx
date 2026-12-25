'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Clock, Eye, ListChecks, Lock, LogOut, SlidersHorizontal, Smile } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { RecordButtonRow, RecordLinkRow } from '@/components/RecordLinkRow'

export default function MorePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [showNotAvailable, setShowNotAvailable] = useState(false)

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

  const notAvailable = () => setShowNotAvailable(true)

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <h1 className="mb-6 font-heading text-[1.75rem] leading-tight font-bold text-primary">More</h1>

          <div className="space-y-6">
            <nav aria-label="More" className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
              <ul className="divide-y divide-border">
                <li><RecordLinkRow href="/care-team/access" icon={Eye} tone="goal" title="Who Can See What" /></li>
                <li><RecordLinkRow href="/todo" icon={ListChecks} tone="goal" title="To Do" /></li>
                <li><RecordLinkRow href="/dashboard#recent-changes-heading" icon={Clock} tone="appointment" title="Recent Changes" /></li>
                <li><RecordButtonRow onClick={notAvailable} icon={Smile} tone="medication" title="Add Another Child" /></li>
                <li><RecordButtonRow onClick={notAvailable} icon={Lock} tone="care" title="Privacy and Security" /></li>
                <li><RecordButtonRow onClick={notAvailable} icon={SlidersHorizontal} tone="emergency" title="Account Settings" /></li>
                <li><RecordButtonRow onClick={() => signOut({ callbackUrl: '/login' })} icon={LogOut} tone="neutral" title="Sign Out" /></li>
              </ul>
            </nav>

            {/* Message for items that have no page in the demo */}
            <div role="status" aria-live="polite">
              {showNotAvailable && (
                <div className="rounded-xl bg-header text-header-foreground px-4 sm:px-5 py-3 min-h-14 flex items-center">
                  <p className="font-medium">Not available in this demo.</p>
                </div>
              )}
            </div>

            <p className="text-center text-sm text-muted-foreground">
              NurKin is a care-coordination tool. It is not a medical or emergency service.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
