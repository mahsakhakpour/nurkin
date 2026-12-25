'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { daysFromToday, toDateInputValue } from '@/lib/demo-data'
import { validateAppointment, type AppointmentErrors, type AppointmentField } from '@/lib/appointments'
import { addAppointment } from '@/lib/appointment-store'

const inputClasses =
  'w-full min-h-11 px-3 py-2 bg-card text-foreground border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring aria-invalid:border-red-800 aria-invalid:ring-1 aria-invalid:ring-red-800'
const labelClasses = 'block text-sm font-medium text-foreground mb-1'

// The next Tuesday after today (a week ahead when today is Tuesday)
const nextTuesday = () => {
  const daysAhead = (2 - new Date().getDay() + 7) % 7 || 7
  return toDateInputValue(daysFromToday(daysAhead))
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return <p id={id} className="mt-1 text-sm font-medium text-red-800">{message}</p>
}

export default function ScheduleAppointmentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const dateInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ type: '', provider: '', date: '', time: '', location: '' })
  const [errors, setErrors] = useState<AppointmentErrors>({})
  const [pickingDate, setPickingDate] = useState(false)
  const [remind, setRemind] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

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

  const updateField = (field: AppointmentField | 'location', value: string) => {
    setForm({ ...form, [field]: value })
    if (field !== 'location' && errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  const tomorrowValue = toDateInputValue(daysFromToday(1))
  const nextTuesdayValue = nextTuesday()
  const dateChoices = [
    { label: 'Tomorrow', value: tomorrowValue },
    // When tomorrow is Tuesday, both chips would be the same day, so Next Tue is the week after
    { label: 'Next Tue', value: nextTuesdayValue === tomorrowValue ? toDateInputValue(daysFromToday(8)) : nextTuesdayValue },
  ]
  const quickChoiceSelected = !pickingDate && dateChoices.some((choice) => choice.value === form.date)

  const pickADate = () => {
    setPickingDate(true)
    const input = dateInputRef.current
    input?.focus()
    try {
      input?.showPicker()
    } catch {
      // Some browsers only open the picker from a direct click on the field
    }
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const found = validateAppointment(form)
    const firstInvalid = (['type', 'provider', 'date', 'time'] as const).find((field) => found[field])
    if (firstInvalid) {
      setErrors(found)
      document.getElementById(`new-appointment-${firstInvalid}`)?.focus()
      return
    }
    addAppointment({
      id: Date.now().toString(),
      type: form.type.trim(),
      provider: form.provider.trim(),
      date: form.date,
      time: form.time,
      location: form.location.trim() || undefined,
    })
    router.push('/calendar')
  }

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <BackLink href="/calendar" label="Calendar" />

          <h1 className="mt-4 mb-6 font-heading text-[1.75rem] leading-tight font-bold text-primary">Schedule Appointment</h1>

          <form onSubmit={handleSave} noValidate>
            <div className="bg-card rounded-xl border border-border border-t-4 border-t-appointment-border shadow-card p-4 sm:p-5 space-y-4">
              <div>
                <label htmlFor="new-appointment-type" className={labelClasses}>Appointment Type</label>
                <input
                  id="new-appointment-type"
                  type="text"
                  required
                  aria-invalid={errors.type ? true : undefined}
                  aria-describedby={errors.type ? 'new-appointment-type-error' : undefined}
                  value={form.type}
                  onChange={(e) => updateField('type', e.target.value)}
                  className={inputClasses}
                  placeholder="e.g., Speech Therapy"
                />
                <FieldError id="new-appointment-type-error" message={errors.type} />
              </div>
              <div>
                <label htmlFor="new-appointment-provider" className={labelClasses}>Provider Name</label>
                <input
                  id="new-appointment-provider"
                  type="text"
                  required
                  aria-invalid={errors.provider ? true : undefined}
                  aria-describedby={errors.provider ? 'new-appointment-provider-error' : undefined}
                  value={form.provider}
                  onChange={(e) => updateField('provider', e.target.value)}
                  className={inputClasses}
                  placeholder="e.g., Casey Brooks, speech therapist"
                />
                <FieldError id="new-appointment-provider-error" message={errors.provider} />
              </div>
              <div>
                <p id="new-appointment-date-choices" className={labelClasses}>Date</p>
                <div role="group" aria-labelledby="new-appointment-date-choices" className="flex gap-2 flex-wrap">
                  {dateChoices.map((choice) => {
                    const selected = quickChoiceSelected && form.date === choice.value
                    return (
                      <button
                        key={choice.label}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setPickingDate(false)
                          updateField('date', choice.value)
                        }}
                        className={`min-h-11 px-4 rounded-full border font-medium transition-colors ${
                          selected ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground border-input hover:bg-secondary'
                        }`}
                      >
                        {choice.label}
                      </button>
                    )
                  })}
                  <button
                    type="button"
                    aria-pressed={!quickChoiceSelected && (pickingDate || form.date !== '')}
                    onClick={pickADate}
                    className={`min-h-11 px-4 rounded-full border font-medium transition-colors ${
                      !quickChoiceSelected && (pickingDate || form.date !== '')
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-card text-foreground border-input hover:bg-secondary'
                    }`}
                  >
                    Pick a date
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="new-appointment-date" className={labelClasses}>Selected date</label>
                <input
                  ref={dateInputRef}
                  id="new-appointment-date"
                  type="date"
                  required
                  min={toDateInputValue(new Date())}
                  aria-invalid={errors.date ? true : undefined}
                  aria-describedby={errors.date ? 'new-appointment-date-error' : undefined}
                  value={form.date}
                  onChange={(e) => {
                    setPickingDate(true)
                    updateField('date', e.target.value)
                  }}
                  className={inputClasses}
                />
                <FieldError id="new-appointment-date-error" message={errors.date} />
              </div>
              <div>
                <label htmlFor="new-appointment-time" className={labelClasses}>Time</label>
                <input
                  id="new-appointment-time"
                  type="time"
                  required
                  aria-invalid={errors.time ? true : undefined}
                  aria-describedby={errors.time ? 'new-appointment-time-error' : undefined}
                  value={form.time}
                  onChange={(e) => updateField('time', e.target.value)}
                  className={inputClasses}
                />
                <FieldError id="new-appointment-time-error" message={errors.time} />
              </div>
              <div>
                <label htmlFor="new-appointment-location" className={labelClasses}>Location</label>
                <input
                  id="new-appointment-location"
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  className={inputClasses}
                  placeholder="e.g., Sample Centre"
                />
              </div>
            </div>

            {/* Reminder: visual only in the demo, nothing is sent */}
            <div className="mt-6 bg-card rounded-xl border border-border shadow-card">
              <label htmlFor="new-appointment-remind" className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 min-h-14 cursor-pointer">
                <span className="text-foreground">Remind me the day before</span>
                <input
                  id="new-appointment-remind"
                  type="checkbox"
                  checked={remind}
                  onChange={(e) => setRemind(e.target.checked)}
                  className="h-6 w-6 shrink-0 cursor-pointer accent-primary"
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-6 w-full min-h-11 px-4 py-3 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Save Appointment
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
