'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import type { Medication } from '@/lib/demo-data'

// Add Medication dialog, shared by the dashboard and the Medications page
export function AddMedicationDialog({
  onAdd,
  onClose,
}: {
  onAdd: (medication: Medication) => void
  onClose: () => void
}) {
  const [newMedication, setNewMedication] = useState({ name: '', dosage: '', frequency: '', purpose: '' })

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault()
    const newMed = {
      id: Date.now().toString(),
      ...newMedication
    }
    onAdd(newMed)
  }

  return (
    <Dialog labelledBy="add-medication-title" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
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
            <button type="button" onClick={onClose} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
          </div>
        </form>
    </Dialog>
  )
}
