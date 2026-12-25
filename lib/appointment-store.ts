'use client'

// One shared client-side appointment list for the demo session, so appointments saved on the
// Schedule Appointment page show on the Calendar page. It resets on page refresh.
// The dashboard keeps its own list and its own Schedule Appointment dialog.
import { useSyncExternalStore } from 'react'
import { demoAppointments, demoPastAppointments, type Appointment } from '@/lib/demo-data'

let appointments: Appointment[] = [...demoPastAppointments, ...demoAppointments]
const initialAppointments = appointments
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useAppointments = () =>
  useSyncExternalStore(subscribe, () => appointments, () => initialAppointments)

export const addAppointment = (appointment: Appointment) => {
  appointments = [...appointments, appointment]
  listeners.forEach((listener) => listener())
}
