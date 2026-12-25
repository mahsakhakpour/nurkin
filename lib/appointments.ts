// Appointment helpers shared by the dashboard's Schedule Appointment dialog and the Calendar pages
import { toDateInputValue, type Appointment } from '@/lib/demo-data'

export type AppointmentField = 'type' | 'provider' | 'date' | 'time'
export type AppointmentErrors = Partial<Record<AppointmentField, string>>

export const toTimeInputValue = (date: Date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

// Build a local Date from the YYYY-MM-DD and HH:MM values that date and time inputs produce
export const appointmentDateTime = (date: string, time: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes)
}

export const validateAppointment = (appointment: Pick<Appointment, 'type' | 'provider' | 'date' | 'time'>): AppointmentErrors => {
  const errors: AppointmentErrors = {}
  const now = new Date()
  const today = toDateInputValue(now)
  if (!appointment.type.trim()) errors.type = 'Enter the appointment type.'
  if (!appointment.provider.trim()) errors.provider = "Enter the provider's name."
  if (!appointment.date) errors.date = 'Choose a date.'
  else if (appointment.date < today) errors.date = 'Choose today or a later date.'
  if (!appointment.time) errors.time = 'Choose a time.'
  else if (appointment.date === today && appointment.time <= toTimeInputValue(now)) {
    errors.time = 'Choose a time later than now.'
  }
  return errors
}

// e.g. "Tue Dec 29" (the year is added when it isn't the current year) and "10:00 AM"
export const formatDay = (when: Date) =>
  when
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...(when.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
    })
    .replace(/,/g, '')
export const formatClock = (when: Date) => when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
