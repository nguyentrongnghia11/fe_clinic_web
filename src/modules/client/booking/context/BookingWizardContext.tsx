"use client"

import React, { createContext, useContext } from "react"
import { useBookingWizard } from "../hooks/useBookingWizard"

export type BookingWizardContextType = ReturnType<typeof useBookingWizard>

const BookingWizardContext = createContext<BookingWizardContextType | null>(null)

export function BookingWizardProvider({ children }: { children: React.ReactNode }) {
  const wizard = useBookingWizard()
  return (
    <BookingWizardContext.Provider value={wizard}>
      {children}
    </BookingWizardContext.Provider>
  )
}

export function useBookingWizardContext(): BookingWizardContextType {
  const context = useContext(BookingWizardContext)
  if (!context) {
    throw new Error("useBookingWizardContext must be used within a BookingWizardProvider")
  }
  return context
}
