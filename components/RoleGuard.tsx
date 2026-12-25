'use client'

import { useSession } from 'next-auth/react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { redirectForRole } from '@/lib/roles'

// Sends a signed-in user away from pages their role can't open, and shows nothing meanwhile.
// Signed-out visitors are still sent to /login by each page.
export function RoleGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const pathname = usePathname()
  const router = useRouter()
  const redirectTo = status === 'authenticated' ? redirectForRole(session.user?.role, pathname) : null

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo)
  }, [redirectTo, router])

  if (redirectTo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return <>{children}</>
}
