import { Phone } from 'lucide-react'
import { telHref } from '@/lib/demo-data'

// Call button (tel: link), as on the Emergency info page
export function CallButton({ name, phone }: { name: string; phone: string }) {
  return (
    <a
      href={telHref(phone)}
      aria-label={`Call ${name}, ${phone}`}
      className="inline-flex shrink-0 items-center justify-center gap-2 min-h-11 px-4 font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
    >
      <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={2.25} />
      Call
    </a>
  )
}
