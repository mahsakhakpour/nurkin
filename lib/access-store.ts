'use client'

// One shared client-side "Who Can See What" list for the demo session, used by the Care Team,
// Who Can See What and Invite Someone pages. It resets on page refresh. No email is ever sent.
import { useSyncExternalStore } from 'react'
import { demoSharedWith, type SharedWithPerson } from '@/lib/demo-data'

let sharedWith: SharedWithPerson[] = demoSharedWith
const initialSharedWith = sharedWith
// True right after Send Invite adds someone, so Who Can See What shows the "Invite added" message
let inviteAdded = false
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

const setSharedWith = (next: SharedWithPerson[], added = false) => {
  sharedWith = next
  inviteAdded = added
  notify()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSharedWith = () =>
  useSyncExternalStore(subscribe, () => sharedWith, () => initialSharedWith)

export const useInviteAdded = () => useSyncExternalStore(subscribe, () => inviteAdded, () => false)

export const addSharedWith = (person: SharedWithPerson) => setSharedWith([...sharedWith, person], true)

export const clearInviteAdded = () => {
  if (!inviteAdded) return
  inviteAdded = false
  notify()
}

export const updateSharedWith = (person: SharedWithPerson) =>
  setSharedWith(sharedWith.map((existing) => (existing.id === person.id ? person : existing)))
