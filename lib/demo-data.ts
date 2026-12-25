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

export const demoMedications: Medication[] = [
  {
    id: '1',
    name: 'Melatonin',
    dosage: '2mg',
    frequency: 'Bedtime',
    purpose: 'Sleep support',
    pharmacy: 'Sample Pharmacy',
    prescribedBy: 'Dr. Lena Ardent, family physician',
    refillDue: toDateInputValue(daysFromToday(4)),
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

// e.g. "Dec 28"
export const formatShortDate = (value: string) =>
  parseDateInputValue(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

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
  { id: '1', name: 'Dr. Lena Ardent', role: 'Family physician', phone: '123-456-7890' },
  { id: '2', name: 'Dr. Jordan Hale', role: 'Neurologist', phone: '123-456-7890' },
  { id: '3', name: 'Casey Brooks', role: 'Speech therapist', phone: '123-456-7890' },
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
