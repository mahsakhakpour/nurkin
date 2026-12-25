'use client'

import { formatTaskDue, type Task } from '@/lib/demo-data'
import { setTaskDone } from '@/lib/task-store'

// One task with a checkbox. Ticking moves it to Done; unticking moves it back.
export function TaskRow({ task, idPrefix = 'task' }: { task: Task; idPrefix?: string }) {
  const inputId = `${idPrefix}-${task.id}`
  return (
    <li>
      <label htmlFor={inputId} className="flex items-start gap-4 px-4 sm:px-5 py-3 cursor-pointer hover:bg-muted transition-colors">
        <input
          id={inputId}
          type="checkbox"
          checked={task.done}
          onChange={(e) => setTaskDone(task.id, e.target.checked)}
          className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-primary"
        />
        <span className="min-w-0">
          <span className={`block font-semibold ${task.done ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{task.title}</span>
          {!task.done && <span className="block text-muted-foreground">{formatTaskDue(task.due)}</span>}
        </span>
      </label>
    </li>
  )
}
