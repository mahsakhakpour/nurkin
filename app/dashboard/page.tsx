'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { CalendarDays, ChevronRight, Clock, ListChecks, Pill, Shield, Target, Users, type LucideIcon } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { Dialog } from '@/components/Dialog'
import { EditChildProfileDialog } from '@/components/EditChildProfileDialog'
import { AddMedicationDialog } from '@/components/AddMedicationDialog'
import { AddCareTeamMemberDialog } from '@/components/AddCareTeamMemberDialog'
import { UpdateGoalsDialog } from '@/components/UpdateGoalsDialog'
import { GoalProgress } from '@/components/GoalProgress'
import { TaskRow } from '@/components/TaskRow'
import { useAppointments } from '@/lib/appointment-store'
import { useTasks } from '@/lib/task-store'
import {
  daysFromToday,
  demoAppointments,
  demoCareTeam,
  demoChild,
  demoRecentChanges,
  demoMedications,
  demoTherapyGoals,
  toDateInputValue,
  type Appointment,
  type CareTeamMember,
  type ChildData,
  type Medication,
  type TherapyGoal,
} from '@/lib/demo-data'
import {
  appointmentDateTime,
  formatClock,
  formatDay,
  validateAppointment,
  type AppointmentErrors,
  type AppointmentField,
} from '@/lib/appointments'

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

const quickDateChoices = [
  { label: 'Tomorrow', days: 1 },
  { label: 'Next week', days: 7 },
] as const

// Category icon: filled circle in the category color with a white icon. Decorative, the text label carries the meaning.
const categoryTileClasses = {
  medication: 'bg-medication text-white',
  care: 'bg-care text-white',
  appointment: 'bg-appointment text-white',
  goal: 'bg-goal text-white',
} as const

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
  const [newAppointment, setNewAppointment] = useState({ type: '', provider: '', date: '', time: '' })
  const [appointmentErrors, setAppointmentErrors] = useState<AppointmentErrors>({})
  
  // Child profile state
  const [childProfile, setChildProfile] = useState<ChildData>(demoChild)
  
  // Therapy goals state
  const [therapyGoals, setTherapyGoals] = useState<TherapyGoal[]>(demoTherapyGoals)
  
  // State for lists
  const [medications, setMedications] = useState<Medication[]>(demoMedications)
  
  const [appointments, setAppointments] = useState<Appointment[]>(demoAppointments)
  
  const [careTeam, setCareTeam] = useState<CareTeamMember[]>(demoCareTeam)

  // Shared lists, also used by the Calendar and To Do pages
  const sharedAppointments = useAppointments()
  const tasks = useTasks()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  // A link with #section (e.g. Recent Changes from the More page) scrolls there once the dashboard has loaded
  useEffect(() => {
    if (status !== 'authenticated' || !window.location.hash) return
    const heading = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    if (!heading) return
    heading.scrollIntoView({ block: 'start' })
    heading.focus({ preventScroll: true })
  }, [status])

  // Handlers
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

  const openEditModal = () => setShowEditProfile(true)

  const openUpdateGoalsModal = () => setShowUpdateGoals(true)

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

  const now = new Date().getTime()
  const nextAppointment = sharedAppointments
    .filter((apt) => appointmentDateTime(apt.date, apt.time).getTime() >= now)
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))[0]
  const openTasks = tasks.filter((task) => !task.done).slice(0, 2)

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />

      <AppHeader userName={session.user?.name} />

      <div className="container mx-auto px-4 sm:px-6 py-6">
        {/* Welcome Section */}
        <div className="mb-6">
          <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Health Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your family&apos;s health records in one place</p>
        </div>

        {/* Emergency info */}
        <Link
          href="/emergency"
          className="mb-6 flex items-center gap-3 sm:gap-4 rounded-xl bg-emergency text-emergency-foreground px-4 sm:px-5 py-4 shadow-card hover:bg-emergency/90 transition-colors"
        >
          <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-care-tint text-care">
            <Shield className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-semibold leading-snug">Emergency info</span>
            <span className="block text-sm text-emergency-foreground/90">Diagnoses, allergies, contacts</span>
          </span>
          <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={2.25} />
        </Link>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard label="Active Medications" count={medications.length} icon={Pill} category="medication" sectionId="medications-heading" sectionTitle="Current Medications" />
          <StatCard label="Care Team" count={careTeam.length} icon={Users} category="care" sectionId="care-team-heading" sectionTitle="Care Team" />
          <StatCard label="Upcoming Appointments" count={appointments.length} icon={CalendarDays} category="appointment" sectionId="appointments-heading" sectionTitle="Upcoming Appointments" />
          <StatCard label="Active Goals" count={therapyGoals.length} icon={Target} category="goal" sectionId="goals-heading" sectionTitle="Therapy Goals" />
        </div>

        {/* Next Appointment, To Do and Recent Changes */}
        <div className="grid lg:grid-cols-3 gap-6 mb-6 items-start">
          {/* Next Appointment */}
          <section aria-labelledby="next-appointment-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card">
            <div className="px-4 sm:px-5 py-3 border-b border-border">
              <h2 id="next-appointment-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                <CategoryIcon icon={CalendarDays} category="appointment" size="sm" />
                Next Appointment
              </h2>
            </div>
            {nextAppointment ? (
              <div className="px-4 sm:px-5 py-3 flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{nextAppointment.type}</p>
                  <p className="text-base text-muted-foreground mt-1">
                    with {nextAppointment.provider}
                    {nextAppointment.location && <> · {nextAppointment.location}</>}
                  </p>
                </div>
                <time dateTime={`${nextAppointment.date}T${nextAppointment.time}`} className="shrink-0 text-right font-semibold text-foreground">
                  <span className="block">{formatDay(appointmentDateTime(nextAppointment.date, nextAppointment.time))}</span>
                  <span className="block">{formatClock(appointmentDateTime(nextAppointment.date, nextAppointment.time))}</span>
                </time>
              </div>
            ) : (
              <p className="px-4 sm:px-5 py-3 text-muted-foreground">No upcoming appointments.</p>
            )}
          </section>

          {/* To Do */}
          <section aria-labelledby="todo-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card overflow-hidden">
            <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
              <h2 id="todo-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                <CategoryIcon icon={ListChecks} category="goal" size="sm" />
                To Do
              </h2>
              <Link href="/todo" aria-label="See all to do tasks" className="inline-flex items-center min-h-11 px-1 rounded-md font-medium text-primary underline underline-offset-4">
                See all
              </Link>
            </div>
            {openTasks.length > 0 ? (
              <ul className="divide-y divide-border">
                {openTasks.map((task) => <TaskRow key={task.id} task={task} idPrefix="dashboard-task" />)}
              </ul>
            ) : (
              <p className="px-4 sm:px-5 py-3 text-muted-foreground">Nothing left to do.</p>
            )}
          </section>

          {/* Recent Changes */}
          <section aria-labelledby="recent-changes-heading" className="bg-card rounded-xl border border-border shadow-card">
            <div className="px-4 sm:px-5 py-3 border-b border-border">
              <h2 id="recent-changes-heading" tabIndex={-1} className="font-heading text-xl font-bold text-primary flex items-center gap-2 scroll-mt-24 rounded-md">
                <CategoryIcon icon={Clock} category="appointment" size="sm" />
                Recent Changes
              </h2>
            </div>
            <ul className="divide-y divide-border">
              {demoRecentChanges.map((change) => (
                <li key={change.id} className="px-4 sm:px-5 py-3">
                  <p className="font-semibold text-foreground">{change.title}</p>
                  <p className="text-base text-muted-foreground mt-1">by {change.by} · {change.when}</p>
                </li>
              ))}
            </ul>
          </section>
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
                  <GoalProgress key={goal.id} goal={goal} />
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
        <AddMedicationDialog
          onAdd={(med) => {
            setMedications([...medications, med])
            setShowAddMedication(false)
          }}
          onClose={() => setShowAddMedication(false)}
        />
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
        <AddCareTeamMemberDialog
          onAdd={(member) => {
            setCareTeam([...careTeam, member])
            setShowAddCareTeam(false)
          }}
          onClose={() => setShowAddCareTeam(false)}
        />
      )}

      {/* Edit Profile Modal */}
      {showEditProfile && (
        <EditChildProfileDialog
          child={childProfile}
          onSave={(updated) => {
            setChildProfile(updated)
            setShowEditProfile(false)
          }}
          onClose={() => setShowEditProfile(false)}
        />
      )}

      {/* Update Goals Modal */}
      {showUpdateGoals && (
        <UpdateGoalsDialog
          goals={therapyGoals}
          onSave={(updated) => {
            setTherapyGoals(updated)
            setShowUpdateGoals(false)
          }}
          onClose={() => setShowUpdateGoals(false)}
        />
      )}
    </div>
  )
}