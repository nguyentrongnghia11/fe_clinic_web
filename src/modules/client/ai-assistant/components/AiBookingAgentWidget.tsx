"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import {
  Mic,
  MicOff,
  Send,
  Calendar,
  Clock,
  MapPin,
  User,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowRight,
  LogIn,
  Layers,
  Package,
  Bot,
} from "lucide-react"
import Link from "next/link"
import {
  sendAiAgentMessage,
  type AiAgentBookingProposal,
  type AiAgentChatResponse,
} from "../services/aiChatService"
import { useAuth } from "@/context/AuthContext"

interface Props {
  onApplyToWizard?: (data: {
    doctorId: string
    branchId: string
    date: string
    time: string
    slotId: string
    profileId?: string
  }) => void
  onSelectPackage?: (pkg: {
    id: string
    code?: string
    name: string
    price: number
    branchName?: string
  }) => void
  isOpen?: boolean
  onClose?: () => void
}

const AGENT_PROMPTS = [
  "Đặt khám Tai Mũi Họng sáng mai tại Cơ sở 1",
  "Tìm lịch khám Tim Mạch sáng thứ Bảy này",
  "Khám Tiêu hóa cho tôi vào chiều mai",
  "Đặt lịch khám Nhi cho bé tuần này",
]

export default function AiBookingAgentWidget({
  onApplyToWizard,
  onSelectPackage,
  isOpen = true,
  onClose,
}: Props) {
  const { isAuthenticated } = useAuth()
  const [inputMessage, setInputMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)

  const [agentResponse, setAgentResponse] = useState<AiAgentChatResponse | null>(null)
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>(undefined)
  const [errorMsg, setErrorMsg] = useState("")
  const [confirmLoading, setConfirmLoading] = useState(false)

  const recognitionRef = useRef<any>(null)
  const silenceTimerRef = useRef<any>(null)
  const speechTextRef = useRef<string>("")

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }

  // Khởi tạo Speech Recognition với Auto-Send khi ngừng nói
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        setSpeechSupported(true)
        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = true
        recognition.lang = "vi-VN"

        recognition.onresult = (event: any) => {
          let currentTranscript = ""
          for (let i = 0; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript
          }
          if (currentTranscript) {
            setInputMessage(currentTranscript)
            speechTextRef.current = currentTranscript

            // Reset silence timer: nếu ngưng nói 1.2s thì tự động gửi!
            clearSilenceTimer()
            silenceTimerRef.current = setTimeout(() => {
              if (speechTextRef.current.trim()) {
                const textToSend = speechTextRef.current.trim()
                try {
                  recognition.stop()
                } catch {}
                setIsListening(false)
                handleSendMessage(textToSend)
              }
            }, 1200)
          }
        }

        recognition.onspeechend = () => {
          // Khi người dùng ngưng phát âm, kích hoạt gửi sau 800ms
          clearSilenceTimer()
          silenceTimerRef.current = setTimeout(() => {
            if (speechTextRef.current.trim()) {
              const textToSend = speechTextRef.current.trim()
              try {
                recognition.stop()
              } catch {}
              setIsListening(false)
              handleSendMessage(textToSend)
            }
          }, 800)
        }

        recognition.onerror = () => {
          clearSilenceTimer()
          setIsListening(false)
        }
        recognition.onend = () => {
          setIsListening(false)
        }

        recognitionRef.current = recognition
      }
    }
    return () => {
      clearSilenceTimer()
    }
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      clearSilenceTimer()
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      try {
        speechTextRef.current = ""
        clearSilenceTimer()
        recognitionRef.current.start()
        setIsListening(true)
      } catch {
        setIsListening(false)
      }
    }
  }

  const handleSendMessage = async (textToSend?: string) => {
    clearSilenceTimer()
    const text = (textToSend || inputMessage).trim()
    if (!text || loading) return

    speechTextRef.current = ""
    setLoading(true)
    setErrorMsg("")
    try {
      const res = await sendAiAgentMessage({
        message: text,
        sessionId,
      })
      if (res.step === "ERROR") {
        setErrorMsg(res.message || "Không thể tìm lịch khám phù hợp.")
      } else {
        setAgentResponse(res)
        if (res.sessionId) setSessionId(res.sessionId)
        if (res.proposal?.patientProfileId) {
          setSelectedProfileId(res.proposal.patientProfileId)
        } else if (res.availableProfiles && res.availableProfiles.length > 0) {
          setSelectedProfileId(res.availableProfiles[0].id)
        }
      }
      setInputMessage("")
    } catch (err: any) {
      setErrorMsg(err?.message || "Không thể kết nối với AI Booking Agent.")
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmBooking = async () => {
    if (!agentResponse?.proposal || confirmLoading) return
    const currentProposal = agentResponse.proposal

    setConfirmLoading(true)
    setErrorMsg("")
    try {
      const res = await sendAiAgentMessage({
        message: "Xác nhận đặt lịch",
        sessionId,
        confirmBooking: true,
        selectedSlotId: currentProposal.slotId,
        selectedProfileId,
      })

      if (res.step === "ERROR") {
        const msg = res.message || "Không thể tạo lịch hẹn tự động."
        setErrorMsg(msg)

        // Nếu lỗi là do tài khoản chưa có hồ sơ bệnh nhân: Tự động chuyển ngay tới Bước 3 tạo hồ sơ!
        if (
          (msg.toLowerCase().includes("hồ sơ") || msg.toLowerCase().includes("chưa có hồ sơ")) &&
          onApplyToWizard
        ) {
          onApplyToWizard({
            doctorId: currentProposal.doctorId,
            branchId: currentProposal.branchId,
            date: currentProposal.date,
            time: currentProposal.startTime,
            slotId: currentProposal.slotId,
          })
          return
        }
      } else {
        setAgentResponse(res)
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Không thể xác nhận đặt lịch.")
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleApplyToWizardClick = () => {
    if (!proposal || !onApplyToWizard) return
    onApplyToWizard({
      doctorId: proposal.doctorId,
      branchId: proposal.branchId,
      date: proposal.date,
      time: proposal.startTime,
      slotId: proposal.slotId,
      profileId: selectedProfileId,
    })
  }

  const handleReset = () => {
    setAgentResponse(null)
    setInputMessage("")
    setErrorMsg("")
  }

  if (!isOpen) return null

  const proposal = agentResponse?.proposal

  return (
    <div className="rounded-2xl border border-emerald-200/90 bg-white p-4 sm:p-5 shadow-xs transition-all mb-6">
      {/* Header Banner - Logo hệ thống + Tiêu đề */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <img
            src="/imgs/logo/logo_favicon.png"
            alt="VitaCare Logo"
            className="h-9 w-9 rounded-xl object-contain shadow-2xs border border-emerald-100"
          />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                AI Booking Agent
              </h3>
              <span className="rounded-full bg-emerald-100/90 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                Tự động lên lịch
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Nói hoặc nhập triệu chứng/nhu cầu, AI sẽ tự động tìm slot và tạo lịch hẹn tối ưu cho bạn
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Input Box - 1 khung duy nhất */}
      <div className="mt-3.5 space-y-2">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSendMessage()
            }}
            placeholder="Ví dụ: Đặt khám Tai mũi họng sáng mai tại cơ sở 1..."
            disabled={loading || confirmLoading}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3.5 pr-20 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
          />

          <div className="absolute right-1.5 flex items-center gap-1">
            {speechSupported && (
              <button
                type="button"
                onClick={toggleListening}
                className={`grid h-7 w-7 place-items-center rounded-lg transition ${
                  isListening
                    ? "bg-red-500 text-white animate-pulse"
                    : "text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                }`}
                title="Bấm để nói bằng giọng nói"
              >
                {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || loading}
              className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Gợi ý mẫu khi chưa có kết quả */}
        {!agentResponse && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {AGENT_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setInputMessage(prompt)
                  handleSendMessage(prompt)
                }}
                className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-emerald-500 hover:bg-emerald-50/60 hover:text-emerald-800 transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="mt-3.5 flex items-center justify-center gap-2 rounded-xl bg-emerald-50/60 p-3 text-xs font-medium text-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-bounce" />
          <span>AI Agent đang phân tích triệu chứng và tìm slot trống...</span>
        </div>
      )}

      {/* Error message / Yêu cầu đăng nhập */}
      {errorMsg && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-xs text-rose-800 space-y-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span className="font-medium">{errorMsg}</span>
          </div>
          {errorMsg.toLowerCase().includes("đăng nhập") && (
            <div className="flex items-center gap-2 pt-1 pl-6">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white text-[11px] hover:bg-emerald-700 transition"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập tài khoản ngay</span>
              </Link>
              {proposal && onApplyToWizard && (
                <button
                  type="button"
                  onClick={handleApplyToWizardClick}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 text-[11px] hover:bg-slate-50 transition"
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Điền thông tin vào Wizard</span>
                </button>
              )}
            </div>
          )}
          {errorMsg.toLowerCase().includes("hồ sơ") && proposal && onApplyToWizard && (
            <div className="flex items-center gap-2 pt-1 pl-6">
              <button
                type="button"
                onClick={handleApplyToWizardClick}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-bold text-white text-[11px] hover:bg-emerald-700 transition cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                <span>Tạo hồ sơ bệnh nhân ngay &rarr;</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUCCESS RESULT - Đặt lịch thành công */}
      {agentResponse?.step === "SUCCESS" && agentResponse.bookingResult && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3.5 pt-3.5 border-t border-emerald-100 space-y-3"
        >
          <div className="flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h4 className="font-bold text-sm">Đặt lịch thành công qua AI Agent!</h4>
          </div>

          <div className="rounded-xl bg-emerald-50/70 p-3.5 text-xs text-slate-800 space-y-2 border border-emerald-100/80">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Mã đặt khám:</span>
              <span className="font-mono font-bold text-emerald-800 text-sm">
                {agentResponse.bookingResult.bookingCode}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Thời gian giữ chỗ:</span>
              <span className="font-semibold text-amber-700">10 phút</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Tổng thanh toán:</span>
              <span className="font-extrabold text-slate-900">
                {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
                  agentResponse.bookingResult.totalAmount
                )}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href="/profile?tab=appointments"
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 px-4 text-center text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition flex items-center justify-center gap-1.5"
            >
              <span>Xem lịch hẹn của tôi</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
            >
              Đặt ca khác
            </button>
          </div>
        </motion.div>
      )}

      {/* COLLECTING_INFO - AI đang hỏi bổ sung thông tin còn thiếu */}
      {agentResponse?.step === "COLLECTING_INFO" && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3.5 pt-3.5 border-t border-slate-100 space-y-3"
        >
          <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
            <div className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700">
              <Bot className="h-3.5 w-3.5" />
            </div>
            <div className="space-y-2 flex-1 text-xs">
              <div className="font-medium text-slate-800 leading-relaxed whitespace-pre-line">
                {agentResponse.message}
              </div>

              {agentResponse.quickSuggestions && agentResponse.quickSuggestions.length > 0 && (
                <div className="pt-2 border-t border-slate-200/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    💡 Gợi ý nhanh (Bấm hoặc nói để chọn):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {agentResponse.quickSuggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInputMessage(sug)
                          handleSendMessage(sug)
                        }}
                        className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-50 hover:border-emerald-400 transition cursor-pointer shadow-2xs"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* PROPOSAL SECTION - Gọn gàng, phẳng, không lồng nhiều khung */}
      {agentResponse?.step === "PROPOSED" && proposal && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3.5 pt-3.5 border-t border-slate-100 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Lịch khám AI đề xuất tối ưu
            </span>
            <span className="text-sm font-extrabold text-slate-900">
              {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(proposal.fee)}
            </span>
          </div>

          {/* Chi tiết ca khám - Dàn phẳng, thoáng */}
          <div className="grid gap-2 sm:grid-cols-2 rounded-xl bg-slate-50/80 p-3 text-xs text-slate-800">
            <div className="flex items-center gap-2.5">
              <User className="h-4 w-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 truncate">{proposal.doctorName}</p>
                <p className="text-[11px] text-slate-500">{proposal.specialtyName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold text-slate-900">
                  {proposal.startTime} - {proposal.endTime}
                </p>
                <p className="text-[11px] text-slate-500">
                  {new Date(proposal.date).toLocaleDateString("vi-VN", {
                    weekday: "short",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:col-span-2 text-slate-600">
              <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
              <p className="truncate font-medium">{proposal.branchName}</p>
            </div>
          </div>

          {/* Chọn hồ sơ bệnh nhân nếu đã đăng nhập và có hồ sơ */}
          {agentResponse.availableProfiles && agentResponse.availableProfiles.length > 0 && (
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-700 block">
                👤 Đặt khám cho người bệnh:
              </label>
              <select
                value={selectedProfileId}
                onChange={(e) => setSelectedProfileId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 font-medium focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {agentResponse.availableProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.relationship || (p.isMain ? "Bản thân" : "Người thân")})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleConfirmBooking}
              disabled={confirmLoading}
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 px-4 text-center text-xs font-bold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              {confirmLoading ? (
                <span>Đang tạo lịch hẹn…</span>
              ) : (
                <>
                  <span>⚡ Xác nhận đặt lịch ngay</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>

            {onApplyToWizard && (
              <button
                type="button"
                onClick={handleApplyToWizardClick}
                className="rounded-xl border border-emerald-300 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer flex items-center gap-1"
                title="Tự động điền thông tin này vào form đặt lịch nhiều bước"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Điền vào Wizard</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
            >
              Tìm lại
            </button>
          </div>
        </motion.div>
      )}

      {/* PROPOSED PACKAGES LIST (Khi người dùng hỏi về Gói Khám) */}
      {agentResponse?.proposedPackages && agentResponse.proposedPackages.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3.5 pt-3.5 border-t border-slate-100 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <Package className="h-4 w-4 text-emerald-600" />
              Gói khám gợi ý phù hợp
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              Tìm thấy {agentResponse.proposedPackages.length} gói khám
            </span>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {agentResponse.proposedPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-xl bg-slate-50/90 p-3 text-xs border border-slate-100 hover:border-emerald-300 transition space-y-2"
              >
                <div className="space-y-1">
                  <p className="font-bold text-slate-900 leading-snug">{pkg.name}</p>
                  <p className="text-[10px] text-slate-500">{pkg.branchName || "Hệ thống VitaCare"}</p>
                  <p className="text-xs font-extrabold text-emerald-700">
                    {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(pkg.price)}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectPackage) {
                        onSelectPackage(pkg)
                      } else {
                        window.location.assign(`/dat-lich?type=facility&packageId=${pkg.id}`)
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-emerald-600 py-1.5 px-3 text-[11px] font-bold text-white shadow-2xs hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <span>Đặt gói này</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50 transition cursor-pointer"
            >
              Tìm câu hỏi khác
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
