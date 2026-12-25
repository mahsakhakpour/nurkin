// Demo roles. The User table already has a role column ("PARENT" by default),
// so the caregiver account is told apart without a database migration.
export const CAREGIVER_ROLE = 'CAREGIVER'

export const isCaregiver = (role?: string | null) => role === CAREGIVER_ROLE

export const homePathFor = (role?: string | null) => (isCaregiver(role) ? '/caregiver' : '/dashboard')

// The only signed-in pages the caregiver can open
export const caregiverPaths = ['/caregiver', '/routines', '/emergency', '/emergency/full-screen']

// Where to send a signed-in user who opens a page that isn't theirs, or null to stay
export const redirectForRole = (role: string | null | undefined, pathname: string) => {
  if (pathname === '/login' || pathname === '/') return null
  const path = pathname.replace(/\/+$/, '') || '/'
  if (isCaregiver(role)) return caregiverPaths.includes(path) ? null : '/caregiver'
  return path === '/caregiver' ? '/dashboard' : null
}
