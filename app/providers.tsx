'use client'

import { SessionProvider } from 'next-auth/react'
import { RoleGuard } from '@/components/RoleGuard'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <RoleGuard>{children}</RoleGuard>
    </SessionProvider>
  )
}