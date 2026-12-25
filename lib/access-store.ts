'use client'

// One shared client-side "Who Can See What" list for the demo session, used by the Care Team,
// Who Can See What and Invite Someone pages. It resets on page refresh. No email is ever sent.
import { useSyncExternalStore } from 'react'
import { demoSharedWith, type SharedWithPerson } from '@/lib/demo-data'

let sharedWith: SharedWithPerson[] = demoSharedWith
const initialSharedWith = sharedWith
const listeners = new Set<() => void>()

const setSharedWith = (next: SharedWithPerson[]) => {
  sharedWith = next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSharedWith = () =>
  useSyncExternalStore(subscribe, () => sharedWith, () => initialSharedWith)

export const addSharedWith = (person: SharedWithPerson) => setSharedWith([...sharedWith, person])

export const updateSharedWith = (person: SharedWithPerson) =>
  setSharedWith(sharedWith.map((existing) => (existing.id === person.id ? person : existing)))
