'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Pill, Target, Users, type LucideIcon } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'

interface ChildData {
  id: string
  name: string
  birthDate: string
  age: number
  diagnoses: string[]
  bloodType: string
  allergies: string[]
}

interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  purpose: string
}

interface Appointment {
  id: string
  type: string
  provider: string
  date: string // YYYY-MM-DD
  time: string // HH:MM, 24-hour
}

type AppointmentField = 'type' | 'provider' | 'date' | 'time'
type AppointmentErrors = Partial<Record<AppointmentField, string>>

interface CareTeamMember {
  id: string
  name: string
  role: string
  phone?: string
}

interface TherapyGoal {
  id: string
  description: string
  currentLevel: number
  targetLevel: number
}

// Sample dates are relative to today so the demo data never goes stale
const daysFromToday = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

const toDateInputValue = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const toTimeInputValue = (date: Date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`

// Build a local Date from the YYYY-MM-DD and HH:MM values that date and time inputs produce
const appointmentDateTime = (date: string, time: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes)
}

// e.g. "Mon, Dec 21 · 10:00 AM" (the year is added when it isn't the current year)
const formatAppointment = (date: string, time: string) => {
  const when = appointmentDateTime(date, time)
  const day = when.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(when.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
  })
  const clock = when.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${day} · ${clock}`
}

const validateAppointment = (appointment: Omit<Appointment, 'id'>): AppointmentErrors => {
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

const quickDateChoices = [
  { label: 'Tomorrow', days: 1 },
  { label: 'Next week', days: 7 },
] as const

const calculateAge = (birthDate: string) => {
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

// Category icon: filled circle in the category color with a white icon. Decorative, the text label carries the meaning.
const categoryTileClasses = {
  medication: 'bg-medication text-white',
  care: 'bg-care text-white',
  appointment: 'bg-appointment text-white',
  goal: 'bg-goal text-white',
} as const

// Every therapy goal uses the brand purple fill (7.02:1 against the track)
const goalFillClass = 'bg-progress-fill'

// Keep the target label inside the track near either end
const targetLabelAlign = (target: number) =>
  target >= 85 ? '-translate-x-full' : target <= 15 ? '' : '-translate-x-1/2'

function CategoryIcon({
  icon: Icon,
  category,
  size = 'md',
}: {
  icon: LucideIcon
  category: keyof typeof categoryTileClasses
  size?: 'sm' | 'md'
}) {
  const box = size === 'sm' ? 'h-7 w-7 rounded-full' : 'h-9 w-9 rounded-full'
  const glyph = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center ${box} ${categoryTileClasses[category]}`}>
      <Icon className={glyph} strokeWidth={2.25} />
    </span>
  )
}

// Stat card hover/focus: the whole border turns the category color (3.1:1+ on the page, 3.4:1+ on the card).
// Appointments use the slightly darker amber border shade, because #d97706 is 2.87:1 on the page.
const statCardCategoryClasses = {
  medication: 'border-t-medication hover:border-medication focus-visible:border-medication',
  care: 'border-t-care hover:border-care focus-visible:border-care',
  appointment: 'border-t-appointment-border hover:border-appointment-border focus-visible:border-appointment-border',
  goal: 'border-t-goal hover:border-goal focus-visible:border-goal',
} as const

// Same-page jump from a stat card: smooth unless the user prefers reduced motion, then focus the section heading.
// Ctrl/Cmd/Shift-click keeps the browser's default behavior.
const jumpToSection = (e: React.MouseEvent<HTMLAnchorElement>, headingId: string) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
  const heading = document.getElementById(headingId)
  if (!heading) return
  e.preventDefault()
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  heading.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  heading.focus({ preventScroll: true })
  window.history.replaceState(null, '', `#${headingId}`)
}

function StatCard({
  label,
  count,
  icon,
  category,
  sectionId,
  sectionTitle,
}: {
  label: string
  count: number
  icon: LucideIcon
  category: keyof typeof categoryTileClasses
  sectionId: string
  sectionTitle: string
}) {
  return (
    <a
      href={`#${sectionId}`}
      onClick={(e) => jumpToSection(e, sectionId)}
      aria-label={`${label}: ${count}. Go to ${sectionTitle}`}
      className={`block cursor-pointer bg-card rounded-xl border border-border border-t-4 p-4 shadow-card transition-[border-color,box-shadow] hover:shadow-lg focus-visible:shadow-lg ${statCardCategoryClasses[category]}`}
    >
      <div className="flex flex-col-reverse items-start gap-2 mb-1 sm:flex-row sm:justify-between">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        <CategoryIcon icon={icon} category={category} />
      </div>
      <p className="text-[2rem] leading-none font-bold text-foreground">{count}</p>
    </a>
  )
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Accessible modal dialog: moves focus in, keeps Tab inside, closes on Escape,
// and returns focus to the element that opened it
function Dialog({
  labelledBy,
  describedBy,
  onClose,
  className,
  children,
}: {
  labelledBy: string
  describedBy?: string
  onClose: () => void
  className: string
  children: React.ReactNode
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    const getFocusable = () =>
      Array.from(dialog?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [])

    ;(getFocusable()[0] ?? dialog)?.focus()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      if (e.key !== 'Tab') return
      const items = getFocusable()
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={className}
      >
        {children}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  // State for modals
  const [showAddMedication, setShowAddMedication] = useState(false)
  const [showAddAppointment, setShowAddAppointment] = useState(false)
  const [showAddCareTeam, setShowAddCareTeam] = useState(false)
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [showUpdateGoals, setShowUpdateGoals] = useState(false)
  
  // State for form data
  const [newMedication, setNewMedication] = useState({ name: '', dosage: '', frequency: '', purpose: '' })
  const [newAppointment, setNewAppointment] = useState({ type: '', provider: '', date: '', time: '' })
  const [appointmentErrors, setAppointmentErrors] = useState<AppointmentErrors>({})
  const [newCareMember, setNewCareMember] = useState({ name: '', role: '' })
  
  // Child profile state
  const [childProfile, setChildProfile] = useState<ChildData>({
    id: '1',
    name: 'Child',
    birthDate: sampleBirthDate,
    age: calculateAge(sampleBirthDate),
    diagnoses: ['Autism Spectrum Disorder', 'Speech Delay'],
    bloodType: 'O+',
    allergies: ['Penicillin']
  })
  
  const [editForm, setEditForm] = useState({
    name: '',
    birthDate: '',
    bloodType: '',
    allergies: '',
    newDiagnosis: ''
  })
  
  // Therapy goals state
  const [therapyGoals, setTherapyGoals] = useState<TherapyGoal[]>([
    { id: '1', description: 'Use 2-word phrases', currentLevel: 45, targetLevel: 80 },
    { id: '2', description: 'Make eye contact', currentLevel: 40, targetLevel: 85 },
    { id: '3', description: 'Sit calmly for 10 min', currentLevel: 50, targetLevel: 90 }
  ])
  
  const [goalUpdates, setGoalUpdates] = useState<{ [key: string]: number }>({})
  
  // State for lists
  const [medications, setMedications] = useState<Medication[]>([
    { id: '1', name: 'Melatonin', dosage: '2mg', frequency: 'Bedtime', purpose: 'Sleep support' }
  ])
  
  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: '1', type: 'Pediatrician', provider: 'Dr. Lena Ardent', date: toDateInputValue(daysFromToday(5)), time: '10:00' },
    { id: '2', type: 'Speech Therapy', provider: 'Priya Haldane', date: toDateInputValue(daysFromToday(12)), time: '14:00' }
  ])
  
  const [careTeam, setCareTeam] = useState<CareTeamMember[]>([
    { id: '1', name: 'Dr. Lena Ardent', role: 'Family physician', phone: '123-456-7890' },
    { id: '2', name: 'Dr. Omar Vellacott', role: 'Neurologist', phone: '123-456-7890' },
    { id: '3', name: 'Priya Haldane', role: 'Speech therapist', phone: '123-456-7890' }
  ])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // Handlers
  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault()
    const newMed = {
      id: Date.now().toString(),
      ...newMedication
    }
    setMedications([...medications, newMed])
    setNewMedication({ name: '', dosage: '', frequency: '', purpose: '' })
    setShowAddMedication(false)
  }

  const updateAppointmentField = (field: AppointmentField, value: string) => {
    setNewAppointment({ ...newAppointment, [field]: value })
    if (appointmentErrors[field]) setAppointmentErrors({ ...appointmentErrors, [field]: undefined })
  }

  const closeAppointmentDialog = () => {
    setShowAddAppointment(false)
    setAppointmentErrors({})
  }

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault()
    const errors = validateAppointment(newAppointment)
    const firstInvalid = (['type', 'provider', 'date', 'time'] as const).find((field) => errors[field])
    if (firstInvalid) {
      setAppointmentErrors(errors)
      document.getElementById(`appointment-${firstInvalid}`)?.focus()
      return
    }
    setAppointmentErrors({})
    const newApt = {
      id: Date.now().toString(),
      ...newAppointment
    }
    setAppointments([...appointments, newApt])
    setNewAppointment({ type: '', provider: '', date: '', time: '' })
    setShowAddAppointment(false)
  }

  const handleAddCareTeam = (e: React.FormEvent) => {
    e.preventDefault()
    const newMember = {
      id: Date.now().toString(),
      ...newCareMember
    }
    setCareTeam([...careTeam, newMember])
    setNewCareMember({ name: '', role: '' })
    setShowAddCareTeam(false)
  }

  const handleEditProfile = (e: React.FormEvent) => {
    e.preventDefault()
    
    const age = calculateAge(editForm.birthDate)
    
    const allergiesArray = editForm.allergies.split(',').map(a => a.trim()).filter(a => a)
    
    let newDiagnoses = [...childProfile.diagnoses]
    if (editForm.newDiagnosis && editForm.newDiagnosis.trim()) {
      newDiagnoses = [...childProfile.diagnoses, editForm.newDiagnosis.trim()]
    }
    
    setChildProfile({
      ...childProfile,
      name: editForm.name,
      birthDate: editForm.birthDate,
      age: age,
      bloodType: editForm.bloodType,
      allergies: allergiesArray,
      diagnoses: newDiagnoses
    })
    
    setShowEditProfile(false)
    setEditForm({ name: '', birthDate: '', bloodType: '', allergies: '', newDiagnosis: '' })
  }

  const handleUpdateGoals = (e: React.FormEvent) => {
    e.preventDefault()
    
    const updatedGoals = therapyGoals.map(goal => ({
      ...goal,
      currentLevel: goalUpdates[goal.id] !== undefined ? goalUpdates[goal.id] : goal.currentLevel
    }))
    
    setTherapyGoals(updatedGoals)
    setShowUpdateGoals(false)
    setGoalUpdates({})
  }

  const openEditModal = () => {
    setEditForm({
      name: childProfile.name,
      birthDate: childProfile.birthDate,
      bloodType: childProfile.bloodType,
      allergies: childProfile.allergies.join(', '),
      newDiagnosis: ''
    })
    setShowEditProfile(true)
  }

  const openUpdateGoalsModal = () => {
    const updates: { [key: string]: number } = {}
    therapyGoals.forEach(goal => {
      updates[goal.id] = goal.currentLevel
    })
    setGoalUpdates(updates)
    setShowUpdateGoals(true)
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />

      {/* Header */}
      <header className="bg-header text-header-foreground sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 py-2">
          <div className="flex justify-between items-center gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="w-8 h-8 shrink-0 bg-white rounded-lg flex items-center justify-center">
                <span className="text-primary font-bold text-sm">N</span>
              </div>
              <span className="font-heading font-bold text-xl text-header-foreground">NurKin</span>
              <span className="hidden sm:inline text-sm bg-white/15 text-header-foreground px-2 py-0.5 rounded">Family Record</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <span className="hidden sm:inline text-sm text-header-foreground">{session.user?.name}</span>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="inline-flex items-center min-h-11 px-3 rounded-lg text-sm font-medium text-header-foreground hover:bg-white/15 focus-visible:outline-white transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 py-6">
        {/* Welcome Section */}
        <div className="mb-6">
          <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Health Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your family&apos;s health records in one place</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard label="Active Medications" count={medications.length} icon={Pill} category="medication" sectionId="medications-heading" sectionTitle="Current Medications" />
          <StatCard label="Care Team" count={careTeam.length} icon={Users} category="care" sectionId="care-team-heading" sectionTitle="Care Team" />
          <StatCard label="Upcoming Appointments" count={appointments.length} icon={CalendarDays} category="appointment" sectionId="appointments-heading" sectionTitle="Upcoming Appointments" />
          <StatCard label="Active Goals" count={therapyGoals.length} icon={Target} category="goal" sectionId="goals-heading" sectionTitle="Therapy Goals" />
        </div>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Child Profile */}
            <div className="bg-card rounded-xl border border-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 className="font-heading text-xl font-bold text-primary">Child Profile</h2>
              </div>
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-xl font-bold text-foreground">{childProfile.name}</h3>
                    <p className="text-muted-foreground mt-1">Age: {childProfile.age} years • Blood Type: {childProfile.bloodType}</p>
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {childProfile.diagnoses.map((diag, idx) => (
                        <span key={idx} className="text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded">
                          {diag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3">
                      <p className="text-sm font-medium text-muted-foreground">Allergies:</p>
                      {childProfile.allergies.length > 0 ? (
                        <div className="flex gap-2 mt-1 flex-wrap">
                          {childProfile.allergies.map((allergy, idx) => (
                            <span key={idx} className="text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded">
                              {allergy}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-base text-foreground">None</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={openEditModal}
                    className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Medications */}
            <div className="bg-card rounded-xl border border-border border-t-4 border-t-medication shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
                <h2 id="medications-heading" tabIndex={-1} className="font-heading text-xl font-bold text-primary flex items-center gap-2 scroll-mt-24 rounded-md">
                  <CategoryIcon icon={Pill} category="medication" size="sm" />
                  Current Medications
                </h2>
                <button
                  onClick={() => setShowAddMedication(true)}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  + Add
                </button>
              </div>
              <div className="divide-y divide-border">
                {medications.map((med) => (
                  <div key={med.id} className="px-4 sm:px-5 py-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-foreground">{med.name}</p>
                        <p className="text-base text-muted-foreground mt-1">{med.dosage} • {med.frequency} • {med.purpose}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Appointments */}
            <div className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
                <h2 id="appointments-heading" tabIndex={-1} className="font-heading text-xl font-bold text-primary flex items-center gap-2 scroll-mt-24 rounded-md">
                  <CategoryIcon icon={CalendarDays} category="appointment" size="sm" />
                  Upcoming Appointments
                </h2>
                <button
                  onClick={() => setShowAddAppointment(true)}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  + Schedule
                </button>
              </div>
              <div className="divide-y divide-border">
                {[...appointments]
                  .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
                  .map((apt) => (
                  <div key={apt.id} className="px-4 sm:px-5 py-3">
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{apt.type}</p>
                        <p className="text-base text-muted-foreground mt-1">with {apt.provider}</p>
                      </div>
                      <time dateTime={`${apt.date}T${apt.time}`} className="shrink-0 text-right text-sm font-medium text-foreground">
                        {formatAppointment(apt.date, apt.time)}
                      </time>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Therapy Goals */}
            <div className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
                <h2 id="goals-heading" tabIndex={-1} className="font-heading text-xl font-bold text-primary flex items-center gap-2 scroll-mt-24 rounded-md">
                  <CategoryIcon icon={Target} category="goal" size="sm" />
                  Therapy Goals
                </h2>
                <button
                  onClick={openUpdateGoalsModal}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Update
                </button>
              </div>
              <div className="p-4 sm:p-5 space-y-4">
                {therapyGoals.map((goal) => (
                  <div key={goal.id}>
                    <div className="flex justify-between items-baseline gap-4 mb-2">
                      <span id={`goal-label-${goal.id}`} className="text-base text-foreground">{goal.description}</span>
                      <span className="text-base font-bold text-foreground">{goal.currentLevel}%</span>
                    </div>
                    <div className="relative pb-7">
                      <div
                        role="progressbar"
                        aria-labelledby={`goal-label-${goal.id}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={goal.currentLevel}
                        aria-valuetext={`${goal.currentLevel}% complete, target ${goal.targetLevel}%`}
                        className="w-full h-3 bg-progress-track border border-progress-track-border rounded-full overflow-hidden"
                      >
                        <div
                          className={`${goalFillClass} h-full rounded-full transition-all duration-500`}
                          style={{ width: `${goal.currentLevel}%` }}
                        ></div>
                      </div>
                      {/* Target marker: visual only, the target is in the progress bar's accessible value */}
                      <div
                        aria-hidden="true"
                        className="absolute -top-[3px] h-[18px] w-[3px] -translate-x-1/2 rounded-full bg-foreground ring-2 ring-white"
                        style={{ left: `${goal.targetLevel}%` }}
                      ></div>
                      <span
                        aria-hidden="true"
                        className={`absolute top-4 whitespace-nowrap text-sm text-muted-foreground ${targetLabelAlign(goal.targetLevel)}`}
                        style={{ left: `${goal.targetLevel}%` }}
                      >
                        Target {goal.targetLevel}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Care Team */}
            <div className="bg-card rounded-xl border border-border border-t-4 border-t-care shadow-card">
              <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
                <h2 id="care-team-heading" tabIndex={-1} className="font-heading text-xl font-bold text-primary flex items-center gap-2 scroll-mt-24 rounded-md">
                  <CategoryIcon icon={Users} category="care" size="sm" />
                  Care Team
                </h2>
                <button
                  onClick={() => setShowAddCareTeam(true)}
                  className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  + Add
                </button>
              </div>
              <div className="divide-y divide-border">
                {careTeam.map((member) => (
                  <div key={member.id} className="px-4 sm:px-5 py-3">
                    <p className="font-semibold text-foreground">{member.role}</p>
                    <p className="text-base text-muted-foreground mt-1">
                      {member.name}
                      {member.phone && <> · <span className="whitespace-nowrap">{member.phone}</span></>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Medication Modal */}
      {showAddMedication && (
        <Dialog labelledBy="add-medication-title" onClose={() => setShowAddMedication(false)} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
            <div className="px-5 py-4 border-b border-border">
              <h2 id="add-medication-title" className="font-heading text-xl font-bold text-foreground">Add Medication</h2>
            </div>
            <form onSubmit={handleAddMedication} className="p-5 space-y-4">
              <div>
                <label htmlFor="medication-name" className="block text-sm font-medium text-foreground mb-1">Medication Name</label>
                <input
                  id="medication-name"
                  type="text"
                  required
                  value={newMedication.name}
                  onChange={(e) => setNewMedication({ ...newMedication, name: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Melatonin"
                />
              </div>
              <div>
                <label htmlFor="medication-dosage" className="block text-sm font-medium text-foreground mb-1">Dosage</label>
                <input
                  id="medication-dosage"
                  type="text"
                  required
                  value={newMedication.dosage}
                  onChange={(e) => setNewMedication({ ...newMedication, dosage: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., 2mg"
                />
              </div>
              <div>
                <label htmlFor="medication-frequency" className="block text-sm font-medium text-foreground mb-1">Frequency</label>
                <input
                  id="medication-frequency"
                  type="text"
                  required
                  value={newMedication.frequency}
                  onChange={(e) => setNewMedication({ ...newMedication, frequency: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Bedtime"
                />
              </div>
              <div>
                <label htmlFor="medication-purpose" className="block text-sm font-medium text-foreground mb-1">Purpose</label>
                <input
                  id="medication-purpose"
                  type="text"
                  required
                  value={newMedication.purpose}
                  onChange={(e) => setNewMedication({ ...newMedication, purpose: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Sleep support"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save</button>
                <button type="button" onClick={() => setShowAddMedication(false)} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
              </div>
            </form>
        </Dialog>
      )}

      {/* Add Appointment Modal */}
      {showAddAppointment && (
        <Dialog labelledBy="add-appointment-title" onClose={closeAppointmentDialog} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
            <div className="px-5 py-4 border-b border-border">
              <h2 id="add-appointment-title" className="font-heading text-xl font-bold text-foreground">Schedule Appointment</h2>
            </div>
            <form onSubmit={handleAddAppointment} noValidate className="p-5 space-y-4">
              <div>
                <label htmlFor="appointment-type" className="block text-sm font-medium text-foreground mb-1">Appointment Type</label>
                <input
                  id="appointment-type"
                  type="text"
                  required
                  aria-invalid={appointmentErrors.type ? true : undefined}
                  aria-describedby={appointmentErrors.type ? 'appointment-type-error' : undefined}
                  value={newAppointment.type}
                  onChange={(e) => updateAppointmentField('type', e.target.value)}
                  className="w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800"
                  placeholder="e.g., Pediatrician, Dentist, Therapy"
                />
                {appointmentErrors.type && (
                  <p id="appointment-type-error" className="mt-1 text-sm font-medium text-red-800">
                    {appointmentErrors.type}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="appointment-provider" className="block text-sm font-medium text-foreground mb-1">Provider Name</label>
                <input
                  id="appointment-provider"
                  type="text"
                  required
                  aria-invalid={appointmentErrors.provider ? true : undefined}
                  aria-describedby={appointmentErrors.provider ? 'appointment-provider-error' : undefined}
                  value={newAppointment.provider}
                  onChange={(e) => updateAppointmentField('provider', e.target.value)}
                  className="w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800"
                  placeholder="e.g., Dr. Lena Ardent"
                />
                {appointmentErrors.provider && (
                  <p id="appointment-provider-error" className="mt-1 text-sm font-medium text-red-800">
                    {appointmentErrors.provider}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="appointment-date" className="block text-sm font-medium text-foreground mb-1">Date</label>
                <div role="group" aria-label="Quick date choices" className="flex gap-2 mb-2">
                  {quickDateChoices.map(({ label, days }) => {
                    const value = toDateInputValue(daysFromToday(days))
                    const selected = newAppointment.date === value
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateAppointmentField('date', value)}
                        className={`min-h-11 px-4 rounded-lg border text-sm font-medium transition-colors ${
                          selected
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-foreground border-input hover:bg-secondary'
                        }`}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
                <input
                  id="appointment-date"
                  type="date"
                  required
                  min={toDateInputValue(new Date())}
                  aria-invalid={appointmentErrors.date ? true : undefined}
                  aria-describedby={appointmentErrors.date ? 'appointment-date-error' : undefined}
                  value={newAppointment.date}
                  onChange={(e) => updateAppointmentField('date', e.target.value)}
                  className="w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800"
                />
                {appointmentErrors.date && (
                  <p id="appointment-date-error" className="mt-1 text-sm font-medium text-red-800">
                    {appointmentErrors.date}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="appointment-time" className="block text-sm font-medium text-foreground mb-1">Time</label>
                <input
                  id="appointment-time"
                  type="time"
                  required
                  aria-invalid={appointmentErrors.time ? true : undefined}
                  aria-describedby={appointmentErrors.time ? 'appointment-time-error' : undefined}
                  value={newAppointment.time}
                  onChange={(e) => updateAppointmentField('time', e.target.value)}
                  className="w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800"
                />
                {appointmentErrors.time && (
                  <p id="appointment-time-error" className="mt-1 text-sm font-medium text-red-800">
                    {appointmentErrors.time}
                  </p>
                )}
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save</button>
                <button type="button" onClick={closeAppointmentDialog} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
              </div>
            </form>
        </Dialog>
      )}

      {/* Add Care Team Modal */}
      {showAddCareTeam && (
        <Dialog labelledBy="add-care-team-title" onClose={() => setShowAddCareTeam(false)} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
            <div className="px-5 py-4 border-b border-border">
              <h2 id="add-care-team-title" className="font-heading text-xl font-bold text-foreground">Add Care Team Member</h2>
            </div>
            <form onSubmit={handleAddCareTeam} className="p-5 space-y-4">
              <div>
                <label htmlFor="care-member-name" className="block text-sm font-medium text-foreground mb-1">Full Name</label>
                <input
                  id="care-member-name"
                  type="text"
                  required
                  value={newCareMember.name}
                  onChange={(e) => setNewCareMember({ ...newCareMember, name: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Dr. Omar Vellacott"
                />
              </div>
              <div>
                <label htmlFor="care-member-role" className="block text-sm font-medium text-foreground mb-1">Role / Specialty</label>
                <input
                  id="care-member-role"
                  type="text"
                  required
                  value={newCareMember.role}
                  onChange={(e) => setNewCareMember({ ...newCareMember, role: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Occupational Therapist"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save</button>
                <button type="button" onClick={() => setShowAddCareTeam(false)} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
              </div>
            </form>
        </Dialog>
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <Dialog labelledBy="edit-profile-title" onClose={() => setShowEditProfile(false)} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-border">
              <h2 id="edit-profile-title" className="font-heading text-xl font-bold text-foreground">Edit Child Profile</h2>
            </div>
            <form onSubmit={handleEditProfile} className="p-5 space-y-4">
              <div>
                <label htmlFor="child-name" className="block text-sm font-medium text-foreground mb-1">Child&apos;s Full Name</label>
                <input
                  id="child-name"
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="child-birth-date" className="block text-sm font-medium text-foreground mb-1">Birth Date</label>
                <input
                  id="child-birth-date"
                  type="date"
                  required
                  value={editForm.birthDate}
                  onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="child-blood-type" className="block text-sm font-medium text-foreground mb-1">Blood Type</label>
                <select
                  id="child-blood-type"
                  value={editForm.bloodType}
                  onChange={(e) => setEditForm({ ...editForm, bloodType: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>
              <div>
                <label htmlFor="child-allergies" className="block text-sm font-medium text-foreground mb-1">Allergies (comma separated)</label>
                <input
                  id="child-allergies"
                  type="text"
                  value={editForm.allergies}
                  onChange={(e) => setEditForm({ ...editForm, allergies: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., Penicillin, Peanuts, Latex"
                />
              </div>
              <div>
                <label htmlFor="child-new-diagnosis" className="block text-sm font-medium text-foreground mb-1">Add New Diagnosis (optional)</label>
                <input
                  id="child-new-diagnosis"
                  type="text"
                  value={editForm.newDiagnosis}
                  onChange={(e) => setEditForm({ ...editForm, newDiagnosis: e.target.value })}
                  className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="e.g., ADHD, Sensory Processing Disorder"
                />
              </div>
              <div className="pt-2">
                <p className="text-sm font-medium text-muted-foreground mb-2">Current Diagnoses:</p>
                <div className="flex gap-2 flex-wrap">
                  {childProfile.diagnoses.map((diag, idx) => (
                    <span key={idx} className="text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded">
                      {diag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save Changes</button>
                <button type="button" onClick={() => setShowEditProfile(false)} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
              </div>
            </form>
        </Dialog>
      )}

      {/* Update Goals Modal */}
      {showUpdateGoals && (
        <Dialog labelledBy="update-goals-title" describedBy="update-goals-description" onClose={() => setShowUpdateGoals(false)} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
            <div className="px-5 py-4 border-b border-border">
              <h2 id="update-goals-title" className="font-heading text-xl font-bold text-foreground">Update Therapy Goals</h2>
              <p id="update-goals-description" className="text-sm text-muted-foreground mt-1">Adjust the progress percentage for each goal</p>
            </div>
            <form onSubmit={handleUpdateGoals} className="p-5 space-y-5">
              {therapyGoals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex justify-between text-sm mb-2">
                    <label htmlFor={`goal-progress-${goal.id}`} className="font-medium text-foreground">{goal.description}</label>
                    <span className="text-primary font-medium">{goalUpdates[goal.id] || goal.currentLevel}%</span>
                  </div>
                  <input
                    id={`goal-progress-${goal.id}`}
                    type="range"
                    min="0"
                    max={goal.targetLevel}
                    value={goalUpdates[goal.id] !== undefined ? goalUpdates[goal.id] : goal.currentLevel}
                    onChange={(e) => setGoalUpdates({
                      ...goalUpdates,
                      [goal.id]: parseInt(e.target.value)
                    })}
                    className="w-full h-11 cursor-pointer accent-primary"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground mt-1">
                    <span>0%</span>
                    <span>Target: {goal.targetLevel}%</span>
                  </div>
                </div>
              ))}
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save Progress</button>
                <button type="button" onClick={() => setShowUpdateGoals(false)} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
              </div>
            </form>
        </Dialog>
      )}
    </div>
  )
}