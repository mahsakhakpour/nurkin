'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Eye, Heart, Phone, Users, type LucideIcon } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { IconCircle } from '@/components/RecordLinkRow'
import { CallButton } from '@/components/CallButton'
import { AddCareTeamMemberDialog } from '@/components/AddCareTeamMemberDialog'
import {
  demoCareTeam,
  demoChild,
  demoDailyCare,
  demoEmergencyContacts,
  sharedSectionCount,
  type CareTeamMember,
} from '@/lib/demo-data'
import { useSharedWith } from '@/lib/access-store'

function PersonRow({ name, detail, phone }: { name: string; detail: string; phone?: string }) {
  return (
    <li className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-semibold text-foreground">{name}</p>
        <p className="text-muted-foreground">{detail}</p>
      </div>
      {phone && <CallButton name={name.replace(/^\d+\.\s*/, '')} phone={phone} />}
    </li>
  )
}

function TeamCard({ id, title, icon, children }: { id: string; title: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="bg-card rounded-xl border border-border border-t-4 border-t-care shadow-card">
      <div className="px-4 sm:px-5 py-3 border-b border-border">
        <h2 id={id} className="font-heading text-xl font-bold text-primary flex items-center gap-2">
          <IconCircle icon={icon} tone="care" size="sm" />
          {title}
        </h2>
      </div>
      <ul className="divide-y divide-border">{children}</ul>
    </section>
  )
}

export default function CareTeamPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const sharedWith = useSharedWith()
  const [careTeam, setCareTeam] = useState<CareTeamMember[]>(demoCareTeam)
  const [showAddCareTeam, setShowAddCareTeam] = useState(false)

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
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Care Team</h1>
            <p className="text-muted-foreground mt-1">Everyone who helps care for {firstName}</p>
          </div>

          <div className="space-y-6">
            <TeamCard id="emergency-contacts-heading" title="Emergency Contacts, in Order" icon={Phone}>
              {demoEmergencyContacts.map((contact, idx) => (
                <PersonRow key={contact.name} name={`${idx + 1}. ${contact.name}`} detail={`${contact.role} · ${contact.phone}`} phone={contact.phone} />
              ))}
            </TeamCard>

            <TeamCard id="doctors-heading" title="Doctors and Therapists" icon={Users}>
              {careTeam.map((member) => (
                <PersonRow
                  key={member.id}
                  name={member.name}
                  detail={member.phone ? `${member.role} · ${member.phone}` : member.role}
                  phone={member.phone}
                />
              ))}
            </TeamCard>

            <TeamCard id="daily-care-heading" title="Daily Care" icon={Heart}>
              {demoDailyCare.map((person) => {
                const access = sharedWith.find((shared) => shared.id === person.accessId)
                const count = access ? sharedSectionCount(access.sections) : 0
                return (
                  <PersonRow
                    key={person.id}
                    name={person.name}
                    detail={`${person.detail} · sees ${count} ${count === 1 ? 'section' : 'sections'}`}
                    phone={person.phone}
                  />
                )
              })}
            </TeamCard>

            <div className="space-y-3">
              <Link
                href="/care-team/access"
                className="flex w-full items-center justify-center gap-2 min-h-11 px-4 py-3 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70 transition-colors"
              >
                <Eye aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
                Who Can See What
              </Link>
              <button
                onClick={() => setShowAddCareTeam(true)}
                className="w-full min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                + Add Care Team Member
              </button>
            </div>
          </div>
        </div>
      </main>

      {showAddCareTeam && (
        <AddCareTeamMemberDialog
          onAdd={(member) => {
            setCareTeam([...careTeam, member])
            setShowAddCareTeam(false)
          }}
          onClose={() => setShowAddCareTeam(false)}
        />
      )}
    </div>
  )
}
