import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

// Back link at the top of a page, as on the Emergency info and Child's Profile pages
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 min-h-11 -ml-1 px-1 rounded-md font-medium text-primary hover:underline"
    >
      <ChevronLeft aria-hidden="true" className="h-5 w-5" strokeWidth={2.25} />
      {label}
    </Link>
  )
}
