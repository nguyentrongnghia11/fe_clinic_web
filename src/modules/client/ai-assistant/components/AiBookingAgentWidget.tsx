"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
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
  Package,
  RotateCcw,
  HeartPulse,
  ShieldCheck,
  Activity,
  Stethoscope,
  Sparkles,
} from "lucide-react"
import Link from "next/link"
import {
  sendAiAgentMessage,
  type AiAgentBookingProposal,
  type AiAgentChatResponse,
  type PackageCardRecommendation,
} from "../services/aiChatService"
import { useAuth } from "@/context/AuthContext"

export interface ChatMessageItem {
  id: string
  sender: "user" | "agent"
  text?: string
  step?: AiAgentChatResponse["step"]
  proposal?: AiAgentBookingProposal | null
  proposedPackages?: PackageCardRecommendation[]
  bookingResult?: any
  quickSuggestions?: string[]
  availableProfiles?: Array<{ id: string; fullName: string; isMain: boolean; relationship: string }>
}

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
  isChatbotModal?: boolean
}

const SUGGESTION_CARDS = [
  {
    icon: Stethoscope,
    colorClass: "text-emerald-600 bg-emerald-500/10 border-emerald-200/70",
    badge: "Cơ sở 1 • Q.5",
    title: "Khám Tai Mũi Họng",
    desc: "Sốt, đau rát họng, nghẹt mũi, viêm xoang, ù tai",
    promptText: "Đặt khám Tai Mũi Họng sáng mai tại Cơ sở 1",
  },
  {
    icon: HeartPulse,
    colorClass: "text-rose-600 bg-rose-500/10 border-rose-200/70",
    badge: "Cuối tuần",
    title: "Khám Tim Mạch",
    desc: "Hồi hộp, tức ngực, khó thở, kiểm tra huyết áp định kỳ",
    promptText: "Tư vấn khám Tim mạch cuối tuần này",
  },
  {
    icon: Activity,
    colorClass: "text-amber-600 bg-amber-500/10 border-amber-200/70",
    badge: "Cơ sở 2 • Q.7",
    title: "Khám Tiêu Hóa & Dạ Dày",
    desc: "Đau dạ dày, trào ngược thực quan, ợ chua, khó tiêu",
    promptText: "Đau dạ dày, khám Tiêu hóa chiều mai",
  },
  {
    icon: ShieldCheck,
    colorClass: "text-blue-600 bg-blue-500/10 border-blue-200/70",
    badge: "Gói khám VIP",
    title: "Tầm Soát Sức Khỏe Tổng Quát",
    desc: "Kiểm tra tổng thể toàn diện chức năng gan, thận, tim phổi",
    promptText: "Tư vấn các gói tầm soát sức khỏe tổng quát",
  },
]

export default function AiBookingAgentWidget({
  onApplyToWizard,
  onSelectPackage,
  isOpen = true,
  onClose,
  isChatbotModal = false,
}: Props) {
  const { isAuthenticated } = useAuth()
  const [inputMessage, setInputMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const sessionIdRef = useRef<string | undefined>(undefined)

  const [chatHistory, setChatHistory] = useState<ChatMessageItem[]>([])
  const [agentResponse, setAgentResponse] = useState<AiAgentChatResponse | null>(null)
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>(undefined)
  const [errorMsg, setErrorMsg] = useState("")
  const [confirmLoading, setConfirmLoading] = useState(false)

  const recognitionRef = useRef<any>(null)
  const silenceTimerRef = useRef<any>(null)
  const speechTextRef = useRef<string>("")
  const messagesContainerRef = useRef<HTMLDivElement | null>(null)

  const scrollToBottom = () => {
    if (chatHistory.length === 0) return
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior: "smooth",
      })
    }
  }

  useEffect(() => {
    if (chatHistory.length > 0) {
      scrollToBottom()
    }
  }, [chatHistory, loading])

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }

  // Khởi tạo Speech Recognition với Auto-Send sau 1.2s im lặng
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
    setInputMessage("")
    setErrorMsg("")
    setLoading(true)

    const userMsgId = `user_${Date.now()}`
    setChatHistory((prev) => [
      ...prev,
      {
        id: userMsgId,
        sender: "user",
        text,
      },
    ])

    try {
      const currentSessionId = sessionIdRef.current || sessionId
      const res = await sendAiAgentMessage({
        message: text,
        sessionId: currentSessionId,
      })

      if (res.sessionId) {
        setSessionId(res.sessionId)
        sessionIdRef.current = res.sessionId
      }
      if (res.proposal?.patientProfileId) {
        setSelectedProfileId(res.proposal.patientProfileId)
      } else if (res.availableProfiles && res.availableProfiles.length > 0) {
        setSelectedProfileId(res.availableProfiles[0].id)
      }

      setAgentResponse(res)

      const agentMsgId = `agent_${Date.now()}`
      setChatHistory((prev) => [
        ...prev,
        {
          id: agentMsgId,
          sender: "agent",
          text: res.message,
          step: res.step,
          proposal: res.proposal,
          proposedPackages: res.proposedPackages,
          bookingResult: res.bookingResult,
          quickSuggestions: res.quickSuggestions,
          availableProfiles: res.availableProfiles,
        },
      ])

      if (res.step === "ERROR") {
        setErrorMsg(res.message || "Không thể tìm lịch khám phù hợp.")
      }
    } catch (err: any) {
      const errMsg = err?.message || "Không thể kết nối với Trợ lý AI."
      setErrorMsg(errMsg)
      setChatHistory((prev) => [
        ...prev,
        {
          id: `agent_${Date.now()}`,
          sender: "agent",
          text: errMsg,
          step: "ERROR",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmBooking = async (activeProposal?: AiAgentBookingProposal | null) => {
    const currentProposal = activeProposal || agentResponse?.proposal
    if (!currentProposal || confirmLoading) return

    setConfirmLoading(true)
    setErrorMsg("")
    try {
      const res = await sendAiAgentMessage({
        message: "Xác nhận đặt lịch",
        sessionId,
        confirmBooking: true,
        selectedSlotId: currentProposal.slotId,
        servicePackageId: currentProposal.servicePackageId,
        selectedProfileId,
      })

      if (res.step === "ERROR") {
        const msg = res.message || "Không thể tạo lịch hẹn tự động."
        setErrorMsg(msg)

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
        const agentMsgId = `agent_${Date.now()}`
        setChatHistory((prev) => [
          ...prev,
          {
            id: agentMsgId,
            sender: "agent",
            text: res.message,
            step: res.step,
            bookingResult: res.bookingResult,
          },
        ])
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Không thể xác nhận đặt lịch.")
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleReset = () => {
    setAgentResponse(null)
    setChatHistory([])
    setSessionId(undefined)
    sessionIdRef.current = undefined
    setInputMessage("")
    setErrorMsg("")
  }

  if (!isOpen) return null

  const latestProposal = agentResponse?.proposal
  const latestPackages = agentResponse?.proposedPackages
  const latestBookingResult = agentResponse?.bookingResult
  const hasResult = Boolean(
    latestBookingResult || latestProposal || (latestPackages && latestPackages.length > 0)
  )

  return (
    <div
      className={
        isChatbotModal
          ? "h-full w-full flex flex-col bg-white overflow-hidden"
          : `rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 mb-6 p-3 sm:p-5 ${
              hasResult ? "max-w-[1220px] mx-auto" : "max-w-4xl mx-auto"
            }`
      }
    >
      {/* HEADER CHO CHẾ ĐỘ CHATBOT MODAL */}
      {isChatbotModal && (
        <div className="flex items-center justify-between border-b border-emerald-800/10 bg-emerald-700 px-4 py-3 text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 shrink-0 rounded-full bg-white p-1 shadow-xs overflow-hidden flex items-center justify-center">
              <img
                src="/imgs/logo/logo_favicon.png"
                alt="VitaCare"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h3 className="text-sm font-semibold leading-tight text-white flex items-center gap-1.5">
                Trợ lý Đặt khám &amp; Tư vấn VitaCare
              </h3>
              <p className="text-[11px] text-emerald-100/90 mt-0.5 flex items-center gap-1.5 font-normal">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                Trực tuyến 24/7 · AI điều hướng chuyên khoa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {chatHistory.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                title="Làm mới đoạn chat"
                className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                title="Đóng cửa sổ"
                className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════ */}
      {/* DYNAMIC LAYOUT: 1 CỘT KHI ĐANG HỎI - 2 CỘT KHI CÓ KẾT QUẢ  */}
      {/* ═════════════════════════════════════════════════════════════ */}
      <div
        className={
          isChatbotModal
            ? `flex-1 overflow-y-auto ${hasResult ? "p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch" : "p-3 sm:p-4 flex flex-col"}`
            : hasResult
            ? "grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch transition-all duration-300"
            : "w-full transition-all duration-300"
        }
      >
        {/* KHUNG CHAT (CỘT TRÁI HOẶC TOÀN BỘ CHIỀU RỘNG) */}
        <div
          className={`flex flex-col relative rounded-2xl bg-gradient-to-b from-emerald-50/25 via-slate-50/50 to-slate-50/70 p-3 sm:p-4 transition-all ${
            isChatbotModal
              ? hasResult
                ? "col-span-12 lg:col-span-7 min-h-[460px] border border-slate-100 shadow-xs"
                : "flex-1 min-h-[480px]"
              : hasResult
              ? "col-span-12 lg:col-span-7 h-[500px] border border-slate-100 shadow-xs"
              : "w-full h-[500px]"
          }`}
        >
          {/* NÚT LÀM MỚI HỘI THOẠI TINH TẾ (CHỈ HIỆN KHI ĐÃ CÓ TIN NHẮN) */}
          {chatHistory.length > 0 && (
            <div className="absolute top-3 right-3 z-10">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/90 backdrop-blur-xs px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 transition shadow-2xs cursor-pointer"
                title="Bắt đầu hội thoại mới"
              >
                <RotateCcw className="h-3 w-3 text-slate-500" />
                <span>Hội thoại mới</span>
              </button>
            </div>
          )}
          {/* VÙNG CUỘN TIN NHẮN */}
          <div
            ref={messagesContainerRef}
            className={`flex-1 pr-1 ${
              chatHistory.length === 0 ? "overflow-hidden" : "overflow-y-auto space-y-3.5 scrollbar-thin"
            }`}
          >
            {/* EMPTY STATE SINH ĐỘNG (THỔI HỒN VÀO TRẢI NGHIỆM CHÀO MỪNG) */}
            {chatHistory.length === 0 && (
              <div className="h-full flex flex-col justify-start items-center text-center pt-2 sm:pt-3 space-y-3 sm:space-y-4">
                <img
                  src="/imgs/logo/logo_favicon.png"
                  alt="VitaCare AI"
                  className="w-11 h-11 object-contain"
                />

                <div className="space-y-1 max-w-lg">
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base leading-snug">
                    Hôm nay bạn cần hỗ trợ đặt lịch khám chuyên khoa nào?
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                    Bạn có thể mô tả triệu chứng bằng giọng nói / tin nhắn, hoặc chọn chuyên khoa gợi ý bên dưới:
                  </p>
                </div>

                {/* Lưới 2x2 Card gợi ý phong cách Glassmorphism cao cấp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-2xl pt-1">
                  {SUGGESTION_CARDS.map((card, idx) => {
                    const IconComp = card.icon
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setInputMessage(card.promptText)
                          handleSendMessage(card.promptText)
                        }}
                        className="group flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-white/95 p-3.5 text-left shadow-2xs hover:border-emerald-500 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 border ${card.colorClass} transition-transform group-hover:scale-105`}
                        >
                          <IconComp className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="font-bold text-xs sm:text-sm text-slate-900 group-hover:text-emerald-700 transition">
                              {card.title}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                              {card.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                            {card.desc}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* DANH SÁCH CÁC LƯỢT TIN NHẮN */}
            {chatHistory.map((item, idx) => {
              const isLast = idx === chatHistory.length - 1

              if (item.sender === "user") {
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end items-end"
                  >
                    <div className="rounded-2xl rounded-br-xs bg-slate-900 text-white px-4 py-2.5 text-xs sm:text-sm font-normal shadow-xs max-w-[85%] leading-relaxed">
                      {item.text}
                    </div>
                  </motion.div>
                )
              }

              // Tin nhắn Agent
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-2.5 max-w-[92%]"
                >
                  <img
                    src="/imgs/logo/logo_favicon.png"
                    alt="AI"
                    className="h-6 w-6 object-contain shrink-0 mt-0.5"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {item.text && (
                      <div className="rounded-2xl rounded-tl-xs bg-white border border-slate-100 px-4 py-2.5 text-xs sm:text-sm text-slate-850 leading-relaxed shadow-xs whitespace-pre-line">
                        {item.text}
                      </div>
                    )}

                    {/* Quick suggestions pills */}
                    {item.step === "COLLECTING_INFO" && item.quickSuggestions && isLast && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.quickSuggestions.map((sug, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => {
                              setInputMessage(sug)
                              handleSendMessage(sug)
                            }}
                            className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50 hover:border-emerald-400 transition cursor-pointer shadow-2xs"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}

            {loading && (
              <div className="flex items-start gap-2.5">
                <img
                  src="/imgs/logo/logo_favicon.png"
                  alt="AI"
                  className="h-6 w-6 object-contain shrink-0 mt-0.5"
                />
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-xs bg-emerald-50/70 border border-emerald-100 px-3.5 py-2 text-xs text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-bounce" />
                  <span className="text-xs font-medium ml-1">Đang kiểm tra lịch trống thực tế...</span>
                </div>
              </div>
            )}
          </div>

          {/* ═════════════════════════════════════════════════════════ */}
          {/* C. NÂNG CẤP THANH INPUT (BO TRÒN, CAO HƠN, VIỀN PHÁT SÁNG) */}
          {/* ═════════════════════════════════════════════════════════ */}
          <div className="pt-3 mt-2 border-t border-slate-100">
            <div className="relative flex items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage()
                }}
                placeholder="Nhập triệu chứng hoặc nhu cầu khám (VD: Khám mắt sáng mai ở CS1)..."
                disabled={loading || confirmLoading}
                style={{ outline: "none", boxShadow: "none" }}
                className="w-full bg-transparent py-2 pl-3 pr-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 border-0 focus:border-0"
              />

              <div className="flex items-center gap-1.5 shrink-0 pr-1">
                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`grid h-9 w-9 place-items-center rounded-xl transition cursor-pointer ${
                      isListening
                        ? "bg-red-500 text-white animate-pulse"
                        : "bg-slate-100/90 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                    title="Bấm để nói nhanh nhu cầu khám (tự động gửi sau khi dừng nói)"
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || loading}
                  className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 disabled:opacity-40 transition cursor-pointer shadow-xs"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ═════════════════════════════════════════════════════════════ */}
        {/* CỘT PHẢI: CHỈ HIỆN KHI CÓ KẾT QUẢ ĐỀ XUẤT (DYNAMIC SPLIT)   */}
        {/* ═════════════════════════════════════════════════════════════ */}
        {hasResult && (
          <div className="col-span-12 lg:col-span-5 min-h-[500px] rounded-2xl border border-slate-100 bg-white p-4 sm:p-5 flex flex-col justify-between shadow-xs">
            {/* THÀNH CÔNG: BIÊN NHẬN ĐẶT LỊCH */}
            {latestBookingResult ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-emerald-800 pb-2 border-b border-slate-100">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                    <span className="font-bold text-sm sm:text-base">Đặt lịch khám thành công!</span>
                  </div>

                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
                      <span className="text-slate-500 font-medium">Mã đặt khám:</span>
                      <span className="font-mono font-extrabold text-base text-emerald-800 tracking-wider">
                        {latestBookingResult.bookingCode}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500">Trạng thái:</span>
                      <span className="font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded text-[11px]">
                        Giữ chỗ 10 phút
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-500">Tổng thanh toán:</span>
                      <span className="font-extrabold text-sm text-slate-900">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(latestBookingResult.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Vui lòng xuất trình mã đặt khám tại quầy tiếp đón để được khám ưu tiên đúng giờ.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Đặt ca khác
                  </button>
                  <Link
                    href="/profile?tab=appointments"
                    className="rounded-xl bg-emerald-600 py-1.5 px-3.5 text-xs font-bold text-white hover:bg-emerald-700 transition inline-flex items-center gap-1 shadow-2xs"
                  >
                    <span>Xem lịch hẹn</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.div>
            ) : latestProposal ? (
              /* ĐỀ XUẤT CA KHÁM BÁC SĨ */
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-850">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Lịch khám tối ưu tìm thấy
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Còn ca trống
                    </span>
                  </div>

                  {/* Chi tiết ca khám */}
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4 space-y-3 shadow-xs">
                    {/* Thông tin dịch vụ & Bác sĩ */}
                    <div className="pb-2.5 border-b border-slate-200/60 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60">
                          {latestProposal.packageName ? "Gói khám dịch vụ" : "Lịch khám bác sĩ"}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-slate-900 text-sm sm:text-base leading-snug">
                        {latestProposal.packageName || `Khám chuyên khoa ${latestProposal.specialtyName}`}
                      </h3>
                      {latestProposal.description && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {latestProposal.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 grid place-items-center shrink-0 font-bold border border-emerald-200/60">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-slate-900 text-sm truncate">
                          {latestProposal.doctorName}
                        </h4>
                        <p className="text-xs text-emerald-700 font-medium">
                          Chuyên khoa: {latestProposal.specialtyName}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div className="rounded-xl bg-white border border-slate-100 p-2.5 flex items-center gap-2">
                        <Clock className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Khung giờ</span>
                          <span className="font-bold text-slate-800 text-xs">
                            {latestProposal.startTime} - {latestProposal.endTime}
                          </span>
                        </div>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-100 p-2.5 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="text-[10px] text-slate-400 block">Ngày khám</span>
                          <span className="font-bold text-slate-800 text-xs">
                            {new Date(latestProposal.date).toLocaleDateString("vi-VN", {
                              weekday: "short",
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-100 p-2.5 text-xs text-slate-700">
                      <MapPin className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="truncate font-medium">{latestProposal.branchName}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1 px-1">
                      <span className="text-xs text-slate-500 font-medium">Phí khám tư vấn:</span>
                      <span className="text-base font-extrabold text-slate-900">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(latestProposal.fee)}
                      </span>
                    </div>
                  </div>

                  {/* Dropdown người khám */}
                  {agentResponse?.availableProfiles && agentResponse.availableProfiles.length > 0 && (
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600 block">
                        👤 Người khám bệnh:
                      </label>
                      <select
                        value={selectedProfileId}
                        onChange={(e) => setSelectedProfileId(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 font-medium focus:border-emerald-500 focus:outline-none shadow-2xs"
                      >
                        {agentResponse.availableProfiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.fullName} ({p.relationship || (p.isMain ? "Bản thân" : "Người thân")})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {/* Nút hành động */}
                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Tìm lại
                  </button>

                  <button
                    type="button"
                    onClick={() => handleConfirmBooking(latestProposal)}
                    disabled={confirmLoading}
                    className="rounded-xl bg-emerald-600 py-2 px-4 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-50 transition cursor-pointer inline-flex items-center gap-1.5"
                  >
                    {confirmLoading ? (
                      <span>Đang tạo lịch…</span>
                    ) : (
                      <>
                        <span>Xác nhận đặt lịch</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ) : latestPackages && latestPackages.length > 0 ? (
              /* DANH SÁCH GÓI KHÁM ĐỀ XUẤT */
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-850">
                      Gói khám gợi ý ({latestPackages.length})
                    </span>
                  </div>

                  <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                    {latestPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="rounded-2xl border border-slate-100 bg-white p-3.5 text-xs space-y-3 hover:border-slate-200 hover:shadow-xs transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-slate-900 text-sm leading-snug">{pkg.name}</h4>
                            {pkg.description && (
                              <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                                {pkg.description}
                              </p>
                            )}
                            <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                              <span className="truncate">{pkg.branchName || "Hệ thống VitaCare Clinic"}</span>
                            </p>
                          </div>
                          <span className="font-bold text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg shrink-0">
                            {new Intl.NumberFormat("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            }).format(pkg.price)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            handleSendMessage(`Đặt giúp tôi gói ${pkg.name}`)
                          }}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-emerald-600 py-2 px-3 text-xs font-semibold text-white transition-all cursor-pointer shadow-xs"
                        >
                          <span>Đặt gói này</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Tìm lại
                  </button>
                </div>
              </motion.div>
            ) : null}
          </div>
        )}
      </div>

      {/* ERROR ALERT */}
      {errorMsg && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50/80 p-2.5 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span className="font-medium flex-1">{errorMsg}</span>
          {errorMsg.toLowerCase().includes("đăng nhập") && (
            <Link
              href="/login"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white text-[11px] hover:bg-emerald-700 transition shrink-0"
            >
              <LogIn className="h-3 w-3" />
              <span>Đăng nhập</span>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
