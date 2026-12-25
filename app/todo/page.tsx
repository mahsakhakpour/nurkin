'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ListChecks } from 'lucide-react'
import { DemoBanner } from '@/components/DemoBanner'
import { AppHeader } from '@/components/AppHeader'
import { BackLink } from '@/components/BackLink'
import { IconCircle } from '@/components/RecordLinkRow'
import { TaskRow } from '@/components/TaskRow'
import { AddTaskDialog } from '@/components/AddTaskDialog'
import { addTask, useTasks } from '@/lib/task-store'

export default function TodoPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const tasks = useTasks()
  const [showAddTask, setShowAddTask] = useState(false)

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

  const open = tasks.filter((task) => !task.done)
  const done = tasks.filter((task) => task.done)

  return (
    <div className="min-h-screen bg-background">
      <DemoBanner />
      <AppHeader userName={session.user?.name} />

      <main className="container mx-auto px-4 sm:px-6 py-6">
        <div className="mx-auto max-w-2xl">
          <BackLink href="/more" label="More" />

          <div className="mt-4 mb-6 flex items-center justify-between gap-3">
            <h1 className="font-heading text-[1.75rem] leading-tight font-bold text-primary">To Do</h1>
            <button
              onClick={() => setShowAddTask(true)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 px-4 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              + Add
            </button>
          </div>

          <div className="space-y-6">
            <section aria-labelledby="this-week-heading" className="bg-card rounded-xl border border-border border-t-4 border-t-goal shadow-card overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="this-week-heading" className="font-heading text-xl font-bold text-primary flex items-center gap-2">
                  <IconCircle icon={ListChecks} tone="goal" size="sm" />
                  This Week
                </h2>
              </div>
              {open.length > 0 ? (
                <ul className="divide-y divide-border">
                  {open.map((task) => <TaskRow key={task.id} task={task} />)}
                </ul>
              ) : (
                <p className="px-4 sm:px-5 py-3 text-muted-foreground">Nothing left to do.</p>
              )}
            </section>

            <section aria-labelledby="done-heading" className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-border">
                <h2 id="done-heading" className="font-heading text-xl font-bold text-primary">Done</h2>
              </div>
              {done.length > 0 ? (
                <ul className="divide-y divide-border">
                  {done.map((task) => <TaskRow key={task.id} task={task} />)}
                </ul>
              ) : (
                <p className="px-4 sm:px-5 py-3 text-muted-foreground">No finished tasks yet.</p>
              )}
            </section>
          </div>
        </div>
      </main>

      {showAddTask && (
        <AddTaskDialog
          onAdd={(task) => {
            addTask(task)
            setShowAddTask(false)
          }}
          onClose={() => setShowAddTask(false)}
        />
      )}
    </div>
  )
}
