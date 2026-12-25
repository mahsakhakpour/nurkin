'use client'

import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Eye, Mail } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle } from '@/components/RecordLinkRow'
import {
  accessRoles,
  accessSections,
  defaultAccessSections,
  type AccessRole,
  type AccessSections,
  type SharedWithPerson,
} from '@/lib/demo-data'
import { addSharedWith, clearInviteAdded, updateSharedWith, useSharedWith } from '@/lib/access-store'

const inputClasses =
  'w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800'
const labelClasses = 'block text-sm font-medium text-foreground mb-1'

// Invite form. With an existing person it is filled in and saves changes instead of inviting.
function InviteForm({ person }: { person?: SharedWithPerson }) {
  const router = useRouter()
  const [email, setEmail] = useState(person?.email ?? '')
  const [emailError, setEmailError] = useState('')
  const [role, setRole] = useState<AccessRole>(person?.role ?? 'Caregiver')
  const [sections, setSections] = useState<AccessSections>(person?.sections ?? defaultAccessSections)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    // A new invite needs an email. For an existing person it stays optional.
    if (!person && !trimmedEmail) {
      setEmailError('Enter their email.')
      document.getElementById('invite-email')?.focus()
      return
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError('Enter an email like name@example.com.')
      document.getElementById('invite-email')?.focus()
      return
    }

    if (person) {
      updateSharedWith({
        ...person,
        email: trimmedEmail || undefined,
        role,
        // A changed role replaces the title shown after the name
        title: role === person.role ? person.title : role.toLowerCase(),
        sections,
      })
    } else {
      // Demo only: no email is sent
      addSharedWith({
        id: Date.now().toString(),
        name: trimmedEmail,
        title: role.toLowerCase(),
        role,
        email: trimmedEmail,
        sections,
      })
    }
    router.push('/care-team/access')
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-6">
        <div className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card p-4 sm:p-5 space-y-4">
          <div>
            <label htmlFor="invite-email" className={labelClasses}>Their email</label>
            <input
              id="invite-email"
              type="email"
              autoComplete="off"
              required={!person}
              aria-invalid={emailError ? true : undefined}
              aria-describedby={emailError ? 'invite-email-error' : undefined}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setEmailError('')
              }}
              className={inputClasses}
              placeholder="name@example.com"
            />
            {emailError && <p id="invite-email-error" className="mt-1 text-sm font-medium text-red-800">{emailError}</p>}
          </div>
          <fieldset>
            <legend className={labelClasses}>Their role</legend>
            <div className="flex gap-2 flex-wrap">
              {accessRoles.map((choice) => (
                <label key={choice} className="cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={choice}
                    checked={role === choice}
                    onChange={() => setRole(choice)}
                    className="peer sr-only"
                  />
                  <span className="inline-flex items-center min-h-11 px-4 rounded-full border border-input bg-card text-foreground font-medium transition-colors hover:bg-secondary peer-checked:bg-primary peer-checked:border-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                    {choice}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset className="min-w-0 bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card">
          <legend className="sr-only">What They Can See</legend>
          <div aria-hidden="true" className="px-4 sm:px-5 py-3 border-b border-border">
            <p className="font-heading text-xl font-bold text-primary flex items-center gap-2">
              <IconCircle icon={Eye} tone="goal" size="sm" />
              What They Can See
            </p>
          </div>
          <ul className="divide-y divide-border">
            {accessSections.map((section) => (
              <li key={section.key}>
                <label htmlFor={`access-${section.key}`} className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 min-h-14 cursor-pointer">
                  <span className="text-foreground">{section.label}</span>
                  <input
                    id={`access-${section.key}`}
                    type="checkbox"
                    checked={sections[section.key]}
                    onChange={(e) => setSections({ ...sections, [section.key]: e.target.checked })}
                    className="h-6 w-6 shrink-0 cursor-pointer accent-primary"
                  />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>

        <div>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            {person ? (
              'Save Changes'
            ) : (
              <>
                <Mail aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
                Send Invite
              </>
            )}
          </button>
          <p className="mt-4 text-center text-sm text-muted-foreground">They&rsquo;ll only see what&rsquo;s switched on.</p>
        </div>
      </div>
    </form>
  )
}

// Reads ?id= from the URL to edit an existing person
function InviteContent() {
  const searchParams = useSearchParams()
  const sharedWith = useSharedWith()
  const id = searchParams.get('id')
  const person = id ? sharedWith.find((shared) => shared.id === id) : undefined

  if (id && !person) {
    return (
      <div className="bg-card rounded-xl border border-border shadow-card p-4 sm:p-5">
        <p className="text-foreground">This person isn&apos;t in the Shared With list.</p>
        <p className="text-muted-foreground mt-1">Go back to Who Can See What to choose someone.</p>
      </div>
    )
  }

  return <InviteForm key={person?.id ?? 'new'} person={person} />
}

export default function InviteSomeonePage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Opening the Invite page again replaces the last "Invite added" message
  useEffect(() => {
    clearInviteAdded()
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
          <BackLink href="/care-team/access" label="Who Can See What" />

          <h1 className="mt-4 mb-6 font-heading text-[1.75rem] leading-tight font-bold text-primary">Invite Someone</h1>

          <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
            <InviteContent />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
