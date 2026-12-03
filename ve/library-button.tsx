"use client"

import type { ReactNode } from "react"
import { openBooking } from "@/lib/booking"

/** The site's counselling button (opens the booking dialog), for library sections. */
export function BookingButton({ attrs, children }: { attrs: Record<string, string>; children: ReactNode }) {
  return (
    <button type="button" className="btn btn-primary" onClick={openBooking} {...attrs}>
      {children} <span className="arrow" aria-hidden="true">→</span>
    </button>
  )
}
