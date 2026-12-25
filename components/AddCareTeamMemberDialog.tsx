'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import type { CareTeamMember } from '@/lib/demo-data'

// Add Care Team Member dialog, shared by the dashboard and the Care Team page
export function AddCareTeamMemberDialog({
  onAdd,
  onClose,
}: {
  onAdd: (member: CareTeamMember) => void
  onClose: () => void
}) {
  const [newCareMember, setNewCareMember] = useState({ name: '', role: '' })

  const handleAddCareTeam = (e: React.FormEvent) => {
    e.preventDefault()
    const newMember = {
      id: Date.now().toString(),
      ...newCareMember
    }
    onAdd(newMember)
  }

  return (
    <Dialog labelledBy="add-care-team-title" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)]">
        <div className="px-5 py-4 border-b border-border">
          <h2 id="add-care-team-title" className="font-heading text-xl font-bold text-foreground">Add Care Team Member</h2>
        </div>
        <form onSubmit={handleAddCareTeam} className="p-5 space-y-4">
          <div>
            <label htmlFor="care-member-name" className="block text-sm font-medium text-foreground mb-1">Full Name</label>
            <input
              id="care-member-name"
              type="text"
              required
              value={newCareMember.name}
              onChange={(e) => setNewCareMember({ ...newCareMember, name: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Dr. Jordan Hale"
            />
          </div>
          <div>
            <label htmlFor="care-member-role" className="block text-sm font-medium text-foreground mb-1">Role / Specialty</label>
            <input
              id="care-member-role"
              type="text"
              required
              value={newCareMember.role}
              onChange={(e) => setNewCareMember({ ...newCareMember, role: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Occupational Therapist"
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
