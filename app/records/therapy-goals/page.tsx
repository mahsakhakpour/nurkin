'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Target } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle } from '@/components/RecordLinkRow'
import { GoalProgress } from '@/components/GoalProgress'
import { UpdateGoalsDialog } from '@/components/UpdateGoalsDialog'
import { AddTherapyGoalDialog } from '@/components/AddTherapyGoalDialog'
import { demoChild, demoTherapyGoals, type TherapyGoal } from '@/lib/demo-data'

export default function TherapyGoalsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [therapyGoals, setTherapyGoals] = useState<TherapyGoal[]>(demoTherapyGoals)
  const [showAddGoal, setShowAddGoal] = useState(false)
  const [showUpdateGoals, setShowUpdateGoals] = useState(false)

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

  const firstName = demoChild.name.split(' ')[0]

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <BackLink href="/records" label="Records" />

          <div className="mt-4 mb-6 flex items-center justify-between gap-3">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">Therapy Goals</h1>
            <button
              onClick={() => setShowAddGoal(true)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Add
            </button>
          </div>

          <section aria-labelledby="active-goals-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card">
            <div className="px-4 sm:px-5 py-3 border-b border-border flex justify-between items-center gap-3">
              <h2 id="active-goals-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                <IconCircle icon={Target} tone="goal" size="sm" />
                Active Goals
              </h2>
              <button
                onClick={() => setShowUpdateGoals(true)}
                className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Update
              </button>
            </div>
            <div className="p-4 sm:p-5 space-y-4">
              {therapyGoals.map((goal) => (
                <GoalProgress key={goal.id} goal={goal} showArea />
              ))}
            </div>
          </section>

          <p className="mt-4 text-center text-sm text-muted-foreground">Targets are set by {firstName}&rsquo;s therapists.</p>
        </div>
      </main>

      {showAddGoal && (
        <AddTherapyGoalDialog
          onAdd={(goal) => {
            setTherapyGoals([...therapyGoals, goal])
            setShowAddGoal(false)
          }}
          onClose={() => setShowAddGoal(false)}
        />
      )}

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
