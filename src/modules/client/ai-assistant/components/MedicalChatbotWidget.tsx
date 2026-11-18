"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import AiBookingAgentWidget from "./AiBookingAgentWidget"

export default function MedicalChatbotWidget({ hideLauncher = false }: { hideLauncher?: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [mounted, setMounted] = useState(false)
  const dialog = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    setMounted(true)
    const open = () => setIsOpen(true)
    window.addEventListener("open-ai-chat", open)
    return () => window.removeEventListener("open-ai-chat", open)
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const focusFrame = requestAnimationFrame(() => dialog.current?.focus())

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
      if (event.key !== "Tab") return
      const items = dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href], textarea:not(:disabled), select:not(:disabled), [tabindex="0"]')
      if (!items?.length) {
        event.preventDefault()
        dialog.current?.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleKey)
    return () => {
      cancelAnimationFrame(focusFrame)
      document.removeEventListener("keydown", handleKey)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [isOpen])

  return (
    <div className="relative pointer-events-auto">
      {!hideLauncher && <button type="button" onClick={() => setIsOpen(true)} aria-label="Mở trợ lý VitaCare" aria-haspopup="dialog" aria-expanded={isOpen} className="grid h-12 w-12 cursor-pointer place-items-center overflow-hidden rounded-full border border-brand/20 bg-white shadow-lg shadow-slate-900/15 transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-14 sm:w-14">
        <img src="/imgs/layout/BOT_Final_SoDo_v1.png" alt="" className="h-full w-full scale-150 object-contain" />
      </button>}

      {mounted && createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.18 }} onClick={() => setIsOpen(false)} className="fixed inset-0 z-[100000] flex items-end justify-end bg-slate-900/25 backdrop-blur-[2px] sm:p-6">
              <motion.div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="vitacare-chat-title" tabIndex={-1} initial={{ y: reducedMotion ? 0 : 24 }} animate={{ y: 0 }} exit={{ y: reducedMotion ? 0 : 24 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} onClick={event => event.stopPropagation()} className={"h-dvh w-full overflow-hidden bg-white shadow-2xl outline-none sm:rounded-2xl " + (expanded ? "sm:h-[calc(100dvh-48px)] sm:w-[min(1120px,calc(100vw-48px))]" : "sm:h-[min(860px,90dvh)] sm:w-[min(680px,calc(100vw-48px))]")}>
                <AiBookingAgentWidget onClose={() => setIsOpen(false)} expanded={expanded} onToggleExpand={() => setExpanded(value => !value)} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}
