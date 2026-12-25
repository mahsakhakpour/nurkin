'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import type { TherapyGoal } from '@/lib/demo-data'

// Update Therapy Goals dialog, shared by the dashboard and the Therapy Goals page
export function UpdateGoalsDialog({
  goals,
  onSave,
  onClose,
}: {
  goals: TherapyGoal[]
  onSave: (updated: TherapyGoal[]) => void
  onClose: () => void
}) {
  const [goalUpdates, setGoalUpdates] = useState<{ [key: string]: number }>(() =>
    Object.fromEntries(goals.map((goal) => [goal.id, goal.currentLevel]))
  )

  const handleUpdateGoals = (e: React.FormEvent) => {
    e.preventDefault()
    
    const updatedGoals = goals.map(goal => ({
      ...goal,
      currentLevel: goalUpdates[goal.id] !== undefined ? goalUpdates[goal.id] : goal.currentLevel
    }))
    
    onSave(updatedGoals)
  }

  return (
    <Dialog labelledBy="update-goals-title" describedBy="update-goals-description" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-border">
          <h2 id="update-goals-title" className="font-heading text-xl font-bold text-foreground">Update Therapy Goals</h2>
          <p id="update-goals-description" className="text-sm text-muted-foreground mt-1">Adjust the progress percentage for each goal</p>
        </div>
        <form onSubmit={handleUpdateGoals} className="p-5 space-y-5">
          {goals.map((goal) => (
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
            <button type="button" onClick={onClose} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
          </div>
        </form>
    </Dialog>
  )
}
