'use client'

import { useState } from 'react'
import { Dialog } from '@/components/Dialog'
import { calculateAge, type ChildData } from '@/lib/demo-data'

// Child profile edit dialog, shared by the dashboard and the Child's Profile page
export function EditChildProfileDialog({
  child,
  onSave,
  onClose,
}: {
  child: ChildData
  onSave: (updated: ChildData) => void
  onClose: () => void
}) {
  const [editForm, setEditForm] = useState({
    name: child.name,
    birthDate: child.birthDate,
    bloodType: child.bloodType,
    allergies: child.allergies.join(', '),
    newDiagnosis: ''
  })

  const handleEditProfile = (e: React.FormEvent) => {
    e.preventDefault()
    
    const age = calculateAge(editForm.birthDate)
    
    const allergiesArray = editForm.allergies.split(',').map(a => a.trim()).filter(a => a)
    
    let newDiagnoses = [...child.diagnoses]
    if (editForm.newDiagnosis && editForm.newDiagnosis.trim()) {
      newDiagnoses = [...child.diagnoses, editForm.newDiagnosis.trim()]
    }
    
    onSave({
      ...child,
      name: editForm.name,
      birthDate: editForm.birthDate,
      age: age,
      bloodType: editForm.bloodType,
      allergies: allergiesArray,
      diagnoses: newDiagnoses
    })
  }

  return (
    <Dialog labelledBy="edit-profile-title" onClose={onClose} className="bg-card rounded-xl shadow-xl max-w-md w-[calc(100%-2rem)] max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-border">
          <h2 id="edit-profile-title" className="font-heading text-xl font-bold text-foreground">Edit Child Profile</h2>
        </div>
        <form onSubmit={handleEditProfile} className="p-5 space-y-4">
          <div>
            <label htmlFor="child-name" className="block text-sm font-medium text-foreground mb-1">Child&apos;s Full Name</label>
            <input
              id="child-name"
              type="text"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="child-birth-date" className="block text-sm font-medium text-foreground mb-1">Birth Date</label>
            <input
              id="child-birth-date"
              type="date"
              required
              value={editForm.birthDate}
              onChange={(e) => setEditForm({ ...editForm, birthDate: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label htmlFor="child-blood-type" className="block text-sm font-medium text-foreground mb-1">Blood Type</label>
            <select
              id="child-blood-type"
              value={editForm.bloodType}
              onChange={(e) => setEditForm({ ...editForm, bloodType: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
            </select>
          </div>
          <div>
            <label htmlFor="child-allergies" className="block text-sm font-medium text-foreground mb-1">Allergies (comma separated)</label>
            <input
              id="child-allergies"
              type="text"
              value={editForm.allergies}
              onChange={(e) => setEditForm({ ...editForm, allergies: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., Penicillin, Peanuts, Latex"
            />
          </div>
          <div>
            <label htmlFor="child-new-diagnosis" className="block text-sm font-medium text-foreground mb-1">Add New Diagnosis (optional)</label>
            <input
              id="child-new-diagnosis"
              type="text"
              value={editForm.newDiagnosis}
              onChange={(e) => setEditForm({ ...editForm, newDiagnosis: e.target.value })}
              className="w-full min-h-11 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="e.g., ADHD, Sensory Processing Disorder"
            />
          </div>
          <div className="pt-2">
            <p className="text-sm font-medium text-muted-foreground mb-2">Current Diagnoses:</p>
            <div className="flex gap-2 flex-wrap">
              {child.diagnoses.map((diag, idx) => (
                <span key={idx} className="text-sm font-medium bg-allergy-tint text-allergy-ink px-2 py-1 rounded">
                  {diag}
                </span>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button type="submit" className="flex-1 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90">Save Changes</button>
            <button type="button" onClick={onClose} className="flex-1 min-h-11 px-4 font-medium bg-secondary text-secondary-foreground border border-input rounded-lg hover:bg-secondary/70">Cancel</button>
          </div>
        </form>
    </Dialog>
  )
}
