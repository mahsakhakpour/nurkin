import { Info } from 'lucide-react'

// Site-wide notice that the app is a demo. Text 12.44:1, icon 7.45:1, bottom border 3.51:1.
export function DemoBanner() {
  return (
    <aside aria-label="Demo notice" className="bg-notice text-notice-foreground border-b border-notice-border">
      <p className="container mx-auto px-4 sm:px-6 py-2 flex items-center justify-center gap-2 text-center text-sm font-medium">
        <Info aria-hidden="true" className="h-4 w-4 shrink-0 text-notice-icon" strokeWidth={2.25} />
        Demo with made-up data. Not a medical or emergency service.
      </p>
    </aside>
  )
}
