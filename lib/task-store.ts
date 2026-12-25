'use client'

// One shared client-side task list for the demo session, used by the To Do page and the
// dashboard's To Do card. It resets on page refresh.
import { useSyncExternalStore } from 'react'
import { demoTasks, type Task } from '@/lib/demo-data'

let tasks: Task[] = demoTasks
const initialTasks = tasks
const listeners = new Set<() => void>()

const setTasks = (next: Task[]) => {
  tasks = next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useTasks = () => useSyncExternalStore(subscribe, () => tasks, () => initialTasks)

export const addTask = (task: Task) => setTasks([...tasks, task])

// Ticking moves a task to Done; unticking moves it back
export const setTaskDone = (id: string, done: boolean) =>
  setTasks(tasks.map((task) => (task.id === id ? { ...task, done } : task)))
