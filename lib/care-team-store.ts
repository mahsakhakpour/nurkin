'use client'

// One shared client-side care team list (doctors and therapists) for the demo session, used by the
// dashboard and the Care Team page. It resets on page refresh.
import { useSyncExternalStore } from 'react'
import { demoCareTeam, type CareTeamMember } from '@/lib/demo-data'

let careTeam: CareTeamMember[] = demoCareTeam
const initialCareTeam = careTeam
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useCareTeam = () => useSyncExternalStore(subscribe, () => careTeam, () => initialCareTeam)

export const addCareTeamMember = (member: CareTeamMember) => {
  careTeam = [...careTeam, member]
  listeners.forEach((listener) => listener())
}
