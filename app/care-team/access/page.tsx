'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect } from 'react'
import { ChevronRight, Eye } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle } from '@/components/RecordLinkRow'
import { demoChild, initialsFor, summarizeAccess } from '@/lib/demo-data'
import { useInviteAdded, useSharedWith } from '@/lib/access-store'

export default function WhoCanSeeWhatPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const sharedWith = useSharedWith()
  const inviteAdded = useInviteAdded()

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
          <BackLink href="/care-team" label="Care Team" />

          <div className="mt-4 mb-6">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Who Can See What</h1>
            <p className="text-muted-foreground mt-1">You decide which parts of {firstName}&rsquo;s information each person can see.</p>
          </div>

          <div className="space-y-6">
            <section aria-labelledby="shared-with-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="shared-with-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={Eye} tone="goal" size="sm" />
                  Shared With
                </h2>
              </div>
              <ul className="divide-y divide-border">
                {sharedWith.map((person) => (
                  <li key={person.id}>
                    <Link
                      href={`/care-team/invite?id=${encodeURIComponent(person.id)}`}
                      className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-muted transition-colors"
                    >
                      <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground font-semibold">
                        {initialsFor(person.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-foreground break-words">
                          {person.title ? `${person.name}, ${person.title}` : person.name}
                        </span>
                        <span className="block text-muted-foreground">{summarizeAccess(person.sections)}</span>
                      </span>
                      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={2.25} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Message after Send Invite */}
            <div role="status" aria-live="polite">
              {inviteAdded && (
                <div className="rounded-xl bg-header text-header-foreground px-4 sm:px-5 py-3 min-h-14 flex items-center">
                  <p className="font-medium">Invite added. This is a demo, so no email was sent.</p>
                </div>
              )}
            </div>

            <Link
              href="/care-team/invite"
              className="flex w-full items-center justify-center min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Invite Someone
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
