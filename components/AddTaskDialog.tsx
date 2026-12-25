'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { toDateInputValue, type Task } from '@/lib/demo-data'

// Add Task dialog, styled like the other v1 dialogs
export function AddTaskDialog({ onAdd, onClose }: { onAdd: (task: Task) => void; onClose: () => void }) {
  const [newTask, setNewTask] = useState({ title: '', due: '' })

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    onAdd({
      id: Date.now().toString(),
      title: newTask.title.trim(),
      due: newTask.due || undefined,
      done: false,
    })
  }

  return (
    <Dialog labelledBy="add-task-title" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
      <div className="px-5 py-4 border-b border-border">
        <h2 id="add-task-title" className="font-heading text-xl font-bold text-foreground">Add Task</h2>
      </div>
      <form onSubmit={handleAddTask} className="p-5 space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-foreground mb-1">Task</label>
          <input
            id="task-title"
            type="text"
            required
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="e.g., Pick up prescription"
          />
        </div>
        <div>
          <label htmlFor="task-due" className="block text-sm font-medium text-foreground mb-1">Due date (optional)</label>
          <input
            id="task-due"
            type="date"
            min={toDateInputValue(new Date())}
            value={newTask.due}
            onChange={(e) => setNewTask({ ...newTask, due: e.target.value })}
            className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex gap-3 pt-4">
          <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save</button>
          <button type="button" onClick={onClose} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
        </div>
      </form>
    </Dialog>
  )
}
