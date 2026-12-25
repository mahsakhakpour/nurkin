'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import type { TherapyGoal } from '@/lib/demo-data'

const inputClasses = 'w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring'
const labelClasses = 'block text-sm font-medium text-foreground mb-1'

// Add Therapy Goal dialog, styled like the other v1 dialogs
export function AddTherapyGoalDialog({
  onAdd,
  onClose,
}: {
  onAdd: (goal: TherapyGoal) => void
  onClose: () => void
}) {
  const [newGoal, setNewGoal] = useState({ description: '', area: '', currentLevel: '', targetLevel: '' })
  const [levelError, setLevelError] = useState('')

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault()
    const currentLevel = Number(newGoal.currentLevel)
    const targetLevel = Number(newGoal.targetLevel)
    if (currentLevel > targetLevel) {
      setLevelError('Current % can’t be higher than Target %.')
      document.getElementById('goal-current')?.focus()
      return
    }
    onAdd({
      id: Date.now().toString(),
      description: newGoal.description.trim(),
      area: newGoal.area.trim() || undefined,
      currentLevel,
      targetLevel,
    })
  }

  return (
    <Dialog labelledBy="add-goal-title" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
      <div className="px-5 py-4 border-b border-border">
        <h2 id="add-goal-title" className="font-heading text-xl font-bold text-foreground">Add Therapy Goal</h2>
      </div>
      <form onSubmit={handleAddGoal} className="p-5 space-y-4">
        <div>
          <label htmlFor="goal-description" className={labelClasses}>Goal</label>
          <input
            id="goal-description"
            type="text"
            required
            value={newGoal.description}
            onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
            className={inputClasses}
            placeholder="e.g., Use 2-word phrases"
          />
        </div>
        <div>
          <label htmlFor="goal-area" className={labelClasses}>Area</label>
          <input
            id="goal-area"
            type="text"
            required
            value={newGoal.area}
            onChange={(e) => setNewGoal({ ...newGoal, area: e.target.value })}
            className={inputClasses}
            placeholder="e.g., Speech therapy"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="goal-current" className={labelClasses}>Current %</label>
            <input
              id="goal-current"
              type="number"
              inputMode="numeric"
              required
              min={0}
              max={100}
              value={newGoal.currentLevel}
              onChange={(e) => {
                setNewGoal({ ...newGoal, currentLevel: e.target.value })
                setLevelError('')
              }}
              aria-invalid={levelError ? true : undefined}
              aria-describedby={levelError ? 'goal-level-error' : undefined}
              className={inputClasses}
              placeholder="e.g., 20"
            />
          </div>
          <div>
            <label htmlFor="goal-target" className={labelClasses}>Target %</label>
            <input
              id="goal-target"
              type="number"
              inputMode="numeric"
              required
              min={0}
              max={100}
              value={newGoal.targetLevel}
              onChange={(e) => {
                setNewGoal({ ...newGoal, targetLevel: e.target.value })
                setLevelError('')
              }}
              className={inputClasses}
              placeholder="e.g., 80"
            />
          </div>
        </div>
        {levelError && (
          <p id="goal-level-error" className="text-sm font-medium text-care">{levelError}</p>
        )}
        <div className="flex gap-3 pt-4">
          <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save</button>
          <button type="button" onClick={onClose} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
        </div>
      </form>
    </Dialog>
  )
}
