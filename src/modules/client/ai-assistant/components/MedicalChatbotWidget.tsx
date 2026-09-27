"use client"

import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import AiBookingAgentWidget from "./AiBookingAgentWidget"

export default function MedicalChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)

  // Lắng nghe sự kiện mở chat từ các nút bên ngoài (ví dụ: nút trên Header hoặc Banner)
  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true)
    window.addEventListener("open-ai-chat", handleOpenChat)
    return () => window.removeEventListener("open-ai-chat", handleOpenChat)
  }, [])

  return (
    <div className="relative pointer-events-auto">
      {/* 1. Floating Action Button (Clean Clinic Branding) */}
      {!isOpen && (
        <div className="relative w-12 h-12 sm:w-14 sm:h-14 z-10 flex items-center justify-center">
          {/* Vòng lan tỏa nhỏ gọn */}
          <span className="absolute inset-0 rounded-full bg-amber-400/50 animate-ping opacity-40 pointer-events-none" />

          {/* Pulsing Green Online Status Dot */}
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5 z-40">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border border-white"></span>
          </span>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Trợ lý Đặt khám & Tư vấn Y tế VitaCare"
            title="Trợ lý Đặt khám & Tư vấn Y tế VitaCare"
            className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-full border border-amber-400/60 shadow-md shadow-amber-500/20 bg-white focus:outline-none cursor-pointer overflow-hidden active:scale-95 transition-all duration-300 p-0 flex items-center justify-center"
          >
            <img
              src="/imgs/layout/BOT_Final_SoDo_v1.png"
              alt="Trợ lý ảo AI"
              className="w-full h-full object-cover scale-105"
            />
          </button>
        </div>
      )}

      {/* 2. Chat Modal Panel (Gắn trực tiếp Trợ lý Đặt khám & Tư vấn thông minh vào Chatbot) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-2 bottom-3 sm:inset-x-auto sm:bottom-24 sm:right-6 z-[100000] flex h-[600px] max-h-[88vh] sm:h-[640px] sm:max-h-[88vh] w-auto sm:w-[580px] md:w-[720px] flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white shadow-2xl"
          >
            <AiBookingAgentWidget
              isOpen={true}
              isChatbotModal={true}
              onClose={() => setIsOpen(false)}
              onApplyToWizard={(data) => {
                setIsOpen(false)
                const url = `/dat-lich?doctor=${data.doctorId}&branchId=${data.branchId}&date=${data.date}&time=${data.time}${
                  data.profileId ? `&profileId=${data.profileId}` : ""
                }`
                window.location.assign(url)
              }}
              onSelectPackage={(pkg) => {
                setIsOpen(false)
                const url = `/dat-lich?flow=health-package&packageId=${pkg.id || pkg.code}`
                window.location.assign(url)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
