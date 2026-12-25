'use client'

import { DemoBanner } from '@/components/DemoBanner'
import { getSession, signIn } from 'next-auth/react'
import { homePathFor } from '@/lib/roles'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useState } from 'react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('parent@example.com')
  const [password, setPassword] = useState('NurKinDemo2026')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  // Google sign-in and password reset aren't part of the demo
  const [showNotAvailable, setShowNotAvailable] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const result = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })
    
    setLoading(false)
    
    if (result?.error) {
      setError('Invalid email or password')
    } else {
      // The caregiver goes to their home page, the parent to the dashboard
      const session = await getSession()
      router.push(homePathFor(session?.user?.role))
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DemoBanner />
      <div className="flex flex-1 items-center justify-center px-4 py-6">
      <div className="max-w-md w-full space-y-6 p-6 sm:p-8 bg-card rounded-xl shadow-card border border-border">
        <div className="text-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground text-xl font-bold">N</span>
          </div>
          <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">
            NurKin
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            Your child&apos;s care, all in one place
          </p>
        </div>
        
        <form className="space-y-5" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full min-h-11 px-3 py-2 border border-input rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full min-h-11 px-3 py-2 border border-input rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-all"
              />
              <div className="mt-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowNotAvailable(true)}
                  className="inline-flex items-center min-h-11 px-1 rounded-md text-sm font-medium text-primary underline underline-offset-4"
                >
                  Forgot password?
                </button>
              </div>
            </div>
          </div>
          
          {error && (
            <div role="alert" className="text-red-800 text-sm font-medium text-center bg-red-50 p-3 rounded-lg">
              {error}
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center min-h-11 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <p className="text-center text-sm text-muted-foreground">or</p>

          <button
            type="button"
            onClick={() => setShowNotAvailable(true)}
            className="w-full min-h-11 py-2.5 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70 transition-colors"
          >
            Continue with Google
          </button>
        </form>

        {/* Message for Google sign-in and Forgot password, which aren't in the demo */}
        <div role="status" aria-live="polite">
          {showNotAvailable && (
            <div className="rounded-xl bg-header text-header-foreground px-4 py-3 text-sm font-medium">
              Not available in this demo. Use a demo account to explore.
            </div>
          )}
        </div>

        <p className="text-center text-base text-foreground">
          New to NurKin?{' '}
          <Link href="/signup" className="font-medium text-primary underline underline-offset-4">
            Create an account
          </Link>
        </p>
        
        <div className="text-center text-sm text-muted-foreground pt-4 border-t border-border">
          <p>Demo credentials</p>
          <p className="font-mono text-sm mt-1">parent@example.com / NurKinDemo2026</p>
          <p className="mt-3">Caregiver demo (Sam)</p>
          <p className="font-mono text-sm mt-1">caregiver@example.com / NurKinDemo2026</p>
        </div>
      </div>
      </div>
    </div>
  )
}