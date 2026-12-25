'use client'

// One shared client-side medication list for the demo session, so edits made on the
// Edit Medication page show on the Medications page. It resets on page refresh.
import { useSyncExternalStore } from 'react'
import {
  demoMedications,
  demoPastMedications,
  toDateInputValue,
  type Medication,
  type PastMedication,
} from '@/lib/demo-data'

interface MedicationState {
  current: Medication[]
  past: PastMedication[]
  // Last change, shown as a message on the Medications page with an Undo button
  notice: { message: string; previous: { current: Medication[]; past: PastMedication[] } } | null
}

let state: MedicationState = { current: demoMedications, past: demoPastMedications, notice: null }
const listeners = new Set<() => void>()

const setState = (next: MedicationState) => {
  state = next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const initialState = state
export const useMedications = () => useSyncExternalStore(subscribe, () => state, () => initialState)

const snapshot = () => ({ current: state.current, past: state.past })

export const addMedication = (medication: Medication) =>
  setState({ ...state, current: [...state.current, medication], notice: null })

export const saveMedication = (medication: Medication) =>
  setState({
    current: state.current.map((med) => (med.id === medication.id ? medication : med)),
    past: state.past,
    notice: { message: `${medication.name} updated`, previous: snapshot() },
  })

export const stopMedication = (id: string) => {
  const medication = state.current.find((med) => med.id === id)
  if (!medication) return
  setState({
    current: state.current.filter((med) => med.id !== id),
    past: [{ id: medication.id, name: medication.name, stoppedDate: toDateInputValue(new Date()) }, ...state.past],
    notice: { message: `${medication.name} stopped`, previous: snapshot() },
  })
}

export const undoLastChange = () => {
  if (!state.notice) return
  setState({ ...state.notice.previous, notice: null })
}

export const clearNotice = () => {
  if (state.notice) setState({ ...state, notice: null })
}
