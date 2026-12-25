'use client'

import { useState } from 'react'
import { DemoBanner } from '@/components/DemoBanner'
import { BackLink } from '@/components/BackLink'

const inputClasses = 'w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring'
const labelClasses = 'block text-sm font-medium text-foreground mb-1'

const signupRoles = [
  { value: 'parent', title: 'Parent or guardian', subtitle: 'I’m setting it up for my child' },
  { value: 'invited', title: 'Invited by a family', subtitle: 'A family asked me to join' },
] as const

// Create Account page. Demo only: no account is created and Google sign-up isn't set up.
export default function SignupPage() {
  const [role, setRole] = useState<(typeof signupRoles)[number]['value']>('parent')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [agreed, setAgreed] = useState(false)
  const [showNotAvailable, setShowNotAvailable] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setShowNotAvailable(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <BackLink href="/login" label="Sign in" />

          <div className="mt-4 mb-6">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Create account</h1>
            <p className="text-muted-foreground mt-1">Are you setting up NurKin for your child, or joining a child&rsquo;s care team?</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <fieldset className="space-y-3">
              <legend className="sr-only">How are you joining NurKin?</legend>
              {signupRoles.map((choice) => {
                const selected = role === choice.value
                return (
                  <label
                    key={choice.value}
                    className={`flex items-center gap-4 rounded-xl border-2 px-4 sm:px-5 py-4 cursor-pointer transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring ${
                      selected ? 'border-primary bg-secondary' : 'border-input bg-card hover:bg-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="signup-role"
                      value={choice.value}
                      checked={selected}
                      onChange={() => setRole(choice.value)}
                      className="h-5 w-5 shrink-0 cursor-pointer accent-primary"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold text-foreground">{choice.title}</span>
                      <span className="block text-muted-foreground">{choice.subtitle}</span>
                    </span>
                  </label>
                )
              })}
            </fieldset>

            <div className="bg-card rounded-xl border border-border shadow-card p-4 sm:p-5 space-y-4">
              <div>
                <label htmlFor="signup-name" className={labelClasses}>Full name</label>
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClasses}
                  placeholder="e.g., Alex Carter"
                />
              </div>
              <div>
                <label htmlFor="signup-email" className={labelClasses}>Email</label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClasses}
                  placeholder="name@example.com"
                />
              </div>
              <div>
                <label htmlFor="signup-password" className={labelClasses}>Password</label>
                <input
                  id="signup-password"
                  type="password"
                  autoComplete="new-password"
                  aria-describedby="signup-password-hint"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputClasses}
                />
                <p id="signup-password-hint" className="mt-1 text-sm text-muted-foreground">At least 12 characters</p>
              </div>
            </div>

            <label htmlFor="signup-agree" className="flex items-center gap-3 min-h-11 cursor-pointer">
              <input
                id="signup-agree"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="h-6 w-6 shrink-0 cursor-pointer accent-primary"
              />
              <span className="text-foreground">I agree to the privacy policy and terms</span>
            </label>

            <div className="space-y-3">
              <button
                type="submit"
                className="w-full min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create account
              </button>
              <button
                type="button"
                onClick={() => setShowNotAvailable(true)}
                className="w-full min-h-11 px-4 py-3 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70 transition-colors"
              >
                Sign up with Google
              </button>
            </div>

            {/* Demo message: no account is created */}
            <div role="status" aria-live="polite">
              {showNotAvailable && (
                <div className="rounded-xl bg-header text-header-foreground px-4 sm:px-5 py-3 min-h-14 flex items-center">
                  <p className="font-medium">Not available in this demo. Use a demo account to explore.</p>
                </div>
              )}
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Your child&rsquo;s information is private. Only people you invite can see it, and only the parts you choose.
            </p>
          </form>
        </div>
      </main>
    </div>
  )
}
