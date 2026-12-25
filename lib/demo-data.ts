// Shared demo data (made up) used by the dashboard and the emergency pages,
// so every page shows the same values.

export interface ChildData {
  id: string
  name: string
  birthDate: string
  age: number
  diagnoses: string[]
  bloodType: string
  allergies: string[]
}

export interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  purpose: string
  pharmacy?: string
  prescribedBy?: string
  refillDue?: string // YYYY-MM-DD
}

export interface PastMedication {
  id: string
  name: string
  stoppedDate: string // YYYY-MM-DD
}

export interface Appointment {
  id: string
  type: string
  provider: string
  date: string // YYYY-MM-DD
  time: string // HH:MM, 24-hour
  location?: string
}

export interface CareTeamMember {
  id: string
  name: string
  role: string
  phone?: string
}

export interface TherapyGoal {
  id: string
  description: string
  currentLevel: number
  targetLevel: number
  area?: string
}

export interface EmergencyContact {
  name: string
  role: string
  phone: string
}

// Sample dates are relative to today so the demo data never goes stale
export const daysFromToday = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

export const toDateInputValue = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const calculateAge = (birthDate: string) => {
  const birthDateObj = new Date(birthDate)
  const today = new Date()
  let age = today.getFullYear() - birthDateObj.getFullYear()
  const monthDiff = today.getMonth() - birthDateObj.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDateObj.getDate())) {
    age--
  }
  return age
}

// Sample child is always 6 years and 4 months old
const sampleBirthDate = (() => {
  const date = new Date()
  date.setFullYear(date.getFullYear() - 6, date.getMonth() - 4)
  return toDateInputValue(date)
})()

export const demoChild: ChildData = {
  id: '1',
  name: 'Mia Carter',
  birthDate: sampleBirthDate,
  age: calculateAge(sampleBirthDate),
  diagnoses: ['Autism Spectrum Disorder', 'Speech Delay'],
  bloodType: 'O+',
  allergies: ['Penicillin'],
}

export const demoTherapyGoals: TherapyGoal[] = [
  { id: '1', description: 'Use 2-word phrases', currentLevel: 45, targetLevel: 80, area: 'Speech therapy' },
  { id: '2', description: 'Make eye contact', currentLevel: 40, targetLevel: 85, area: 'Speech therapy' },
  { id: '3', description: 'Sit calmly for 10 min', currentLevel: 50, targetLevel: 90, area: 'Behaviour therapy' },
]

// Melatonin refill, 4 days from today: used by the Medications page and the "Refill Melatonin" task
const melatoninRefillDate = toDateInputValue(daysFromToday(4))

export const demoMedications: Medication[] = [
  {
    id: '1',
    name: 'Melatonin',
    dosage: '2mg',
    frequency: 'Bedtime',
    purpose: 'Sleep support',
    pharmacy: 'Sample Pharmacy',
    prescribedBy: 'Dr. Lena Ardent, family physician',
    refillDue: melatoninRefillDate,
  },
]

export const demoPastMedications: PastMedication[] = [
  { id: 'past-1', name: 'Vitamin D drops', stoppedDate: toDateInputValue(daysFromToday(-60)) },
]

export const medicationFrequencyChoices = ['Bedtime', 'Once a day', 'Twice a day', 'As needed']

const parseDateInputValue = (value: string) => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// e.g. "Oct 2026"
export const formatShortMonth = (value: string) =>
  parseDateInputValue(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

export const demoAppointments: Appointment[] = [
  { id: '1', type: 'Pediatrician', provider: 'Dr. Lena Ardent', date: toDateInputValue(daysFromToday(5)), time: '10:00', location: 'Sample Clinic' },
  { id: '2', type: 'Speech Therapy', provider: 'Casey Brooks', date: toDateInputValue(daysFromToday(12)), time: '14:00', location: 'Sample Centre' },
]

// Shown in the Calendar's History tab
export const demoPastAppointments: Appointment[] = [
  { id: 'past-1', type: 'Neurology check-up', provider: 'Dr. Jordan Hale', date: toDateInputValue(daysFromToday(-21)), time: '11:00', location: 'Sample Clinic' },
]

export const demoCareTeam: CareTeamMember[] = [
  { id: '1', name: 'Dr. Lena Ardent', role: 'Family physician', phone: '604-555-0110' },
  { id: '2', name: 'Dr. Jordan Hale', role: 'Neurologist', phone: '604-555-0131' },
  { id: '3', name: 'Casey Brooks', role: 'Speech therapist', phone: '604-555-0123' },
]

// Emergency info
export const demoCareCardNumber = '9876 543 210'

export const demoEmergencyPlanSteps = [
  'Stay with the child and keep them safe',
  'Follow the steps in the doctor’s plan',
  'Call 911 if it doesn’t ease as the plan says',
]

// In the order to call
export const demoEmergencyContacts: EmergencyContact[] = [
  { name: 'Alex Carter', role: 'Parent', phone: '604-555-0142' },
  { name: 'Dr. Jordan Hale', role: 'Neurologist', phone: '604-555-0131' },
]

// e.g. "Melatonin 2mg, at bedtime"
export const formatMedicationForEmergency = (med: Medication) =>
  `${med.name} ${med.dosage}, at ${med.frequency.toLowerCase()}`

// tel: link value, digits only
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

// Care and school
export const demoCareAndSchool = [
  { label: 'Pharmacy', value: 'Sample Pharmacy' },
  { label: 'School', value: 'Sample Daycare' },
  { label: 'Teacher', value: 'Daycare educator' },
  { label: 'Caregiver', value: 'Sam, Sample Centre' },
]

export const demoTherapyPrograms = ['Speech', 'Behaviour']

// e.g. "June 2020"
export const formatBirthMonth = (birthDate: string) => {
  const [year, month] = birthDate.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// Daily care on the Care Team page. accessId links each person to their row in Who Can See What.
export interface DailyCarePerson {
  id: string
  name: string
  detail: string
  phone: string
  accessId: string
}

export const demoDailyCare: DailyCarePerson[] = [
  { id: 'daily-1', name: 'Sam', detail: 'Caregiver, Sample Centre', phone: '604-555-0150', accessId: 'access-1' },
  { id: 'daily-2', name: 'Daycare educator', detail: 'Sample Daycare', phone: '604-555-0160', accessId: 'access-2' },
]

// Who Can See What
export const accessSections = [
  { key: 'emergency', label: 'Emergency info', short: 'emergency info' },
  { key: 'routines', label: 'Routines and what helps', short: 'routines' },
  { key: 'schedule', label: 'Schedule', short: 'schedule' },
  { key: 'allergies', label: 'Allergies', short: 'allergies' },
  { key: 'medications', label: 'Medications', short: 'medications' },
  { key: 'therapyNotes', label: 'Therapy notes', short: 'therapy notes' },
  { key: 'medicalHistory', label: 'Medical history', short: 'medical history' },
] as const

export type AccessSectionKey = (typeof accessSections)[number]['key']
export type AccessSections = Record<AccessSectionKey, boolean>

export const accessRoles = ['Caregiver', 'Educator', 'Teacher', 'Nurse', 'Doctor'] as const
export type AccessRole = (typeof accessRoles)[number]

export interface SharedWithPerson {
  id: string
  name: string
  title?: string // shown after the name, e.g. "Sam, caregiver"
  role: AccessRole
  email?: string
  sections: AccessSections
}

// Switches for a new invite
export const defaultAccessSections: AccessSections = {
  emergency: true,
  routines: true,
  schedule: true,
  allergies: true,
  medications: false,
  therapyNotes: false,
  medicalHistory: false,
}

export const demoSharedWith: SharedWithPerson[] = [
  { id: 'access-1', name: 'Sam', title: 'caregiver', role: 'Caregiver', sections: { ...defaultAccessSections } },
  { id: 'access-2', name: 'Daycare educator', role: 'Educator', sections: { ...defaultAccessSections, allergies: false } },
  {
    id: 'access-3',
    name: 'Dr. Lena Ardent',
    title: 'family physician',
    role: 'Doctor',
    sections: { emergency: true, routines: true, schedule: true, allergies: true, medications: true, therapyNotes: true, medicalHistory: true },
  },
]

export const sharedSectionCount = (sections: AccessSections) => Object.values(sections).filter(Boolean).length

// e.g. "Emergency info, routines, schedule, allergies". Daily notes are never shared.
export const summarizeAccess = (sections: AccessSections) => {
  const on = accessSections.filter((section) => sections[section.key])
  if (on.length === accessSections.length) return 'Everything except daily notes'
  if (on.length === 0) return 'Nothing yet'
  const text = on.map((section) => section.short).join(', ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// "Sam" -> "S", "Daycare educator" -> "DE", "Dr. Lena Ardent" -> "LA", "name@example.com" -> "N"
export const initialsFor = (name: string) =>
  name.includes('@')
    ? name.charAt(0).toUpperCase()
    : name
    .replace(/^(Dr|Mr|Mrs|Ms)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

// To Do
export interface Task {
  id: string
  title: string
  due?: string // YYYY-MM-DD
  done: boolean
}

export const demoTasks: Task[] = [
  { id: 'task-1', title: 'Refill Melatonin', due: melatoninRefillDate, done: false },
  { id: 'task-2', title: 'Send consent form to daycare', due: toDateInputValue(daysFromToday(6)), done: false },
  { id: 'task-3', title: 'Update emergency plan after doctor visit', done: false },
  { id: 'task-4', title: 'Book follow-up with neurologist', done: true },
]

// e.g. "Mon Dec 28" (the year is added when it isn't the current year)
export const formatDueDate = (due: string) => {
  const [year, month, day] = due.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const text = date
    .toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      ...(year !== new Date().getFullYear() && { year: 'numeric' }),
    })
    .replace(/,/g, '')
  return text
}

// e.g. "Due Mon Dec 28" or "No date"
export const formatTaskDue = (due?: string) => (due ? `Due ${formatDueDate(due)}` : 'No date')

// Recent Changes card on the dashboard
export const demoRecentChanges = [
  { id: 'change-1', title: 'Melatonin dose updated', by: 'Alex Carter', when: '2 days ago' },
]


// Caregiver view
export const demoTodayWithChild = [
  { id: 'today-1', title: 'Daycare', detail: '9:00 AM to 3:00 PM' },
  { id: 'today-2', title: 'Pick-up by Alex', detail: '3:00 PM' },
]

export const demoNotShared = ['Therapy notes', 'Medical history']

// Routines and What Helps
export const demoDailyRoutine = [
  { time: '9:00 AM', activity: 'Arrive, quiet play' },
  { time: '10:30 AM', activity: 'Snack' },
  { time: '12:00 PM', activity: 'Lunch, then quiet corner' },
  { time: '2:30 PM', activity: 'Outdoor time' },
]

export const demoWhatHelps = [
  'Headphones when it’s loud',
  'A 5-minute warning before changing activities',
  'Her favourite blanket at rest time',
]

export const demoThingsToAvoid = ['Sudden changes without warning', 'Bright flashing lights']

export const demoRoutinesSummary = 'Quiet corner after lunch. Headphones help.'
export const demoRoutinesUpdated = { by: 'Alex', when: '2 weeks ago' }
