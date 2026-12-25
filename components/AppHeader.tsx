'use client'

import { signOut, useSession } from 'next-auth/react'
import { isCaregiver } from '@/lib/roles'
import { demoChild } from '@/lib/demo-data'
import { AppNav } from '@/components/AppNav'

// Signed-in app header and main menu, shared by every signed-in page. The caregiver's badge names the child they care for.
export function AppHeader({ userName }: { userName?: string | null }) {
  const { data: session } = useSession()
  const caregiver = isCaregiver(session?.user?.role)
  return (
    <>
    <header className="bg-header text-header-foreground sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 py-2">
        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 shrink-0 bg-white rounded-lg flex items-center justify-center">
              <span className="text-primary font-bold text-sm">N</span>
            </div>
            <span className="font-heading font-bold text-xl text-header-foreground">NurKin</span>
            {caregiver ? (
              <span className="truncate text-sm bg-white/15 text-header-foreground px-2 py-0.5 rounded">Caring for {demoChild.name.split(' ')[0]}</span>
            ) : (
              <span className="hidden sm:inline text-sm bg-white/15 text-header-foreground px-2 py-0.5 rounded">Family Record</span>
            )}
          </div>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <span className="hidden sm:inline text-sm text-header-foreground">{userName}</span>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="inline-flex items-center min-h-11 px-3 rounded-lg text-sm font-medium text-header-foreground hover:bg-white/15 focus-visible:outline-white transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
    <AppNav caregiver={caregiver} />
    </>
  )
}
