"use client"

import React, { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Send,
  RotateCcw,
  Mic,
  MicOff,
} from "lucide-react"
import AiMessageItem from "./AiMessageItem"
import { streamAiChatMessage, type AiChatResponsePayload } from "../services/aiChatService"

interface Message {
  id: string
  sender: "user" | "bot"
  text?: string
  payload?: AiChatResponsePayload
  isStreaming?: boolean
  timestamp: Date
}

const QUICK_SUGGESTIONS = [
  "Phòng khám có bao nhiêu chuyên khoa?",
  "Địa chỉ các chi nhánh và giờ làm việc?",
  "Tôi bị đau đầu, chóng mặt và buồn nôn",
  "Bị tức ngực trái lan ra sau lưng khi vận động",
  "Tư vấn gói khám sức khỏe tổng quát",
]

export default function MedicalChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [inputMessage, setInputMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [isListening, setIsListening] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<any>(null)

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "bot",
      text: `Xin chào! Tôi là **Trợ lý Tư vấn Y tế VitaCare** 👋\n\nTôi luôn sẵn sàng hỗ trợ bạn:\n- 🏥 Thông tin chi nhánh, giờ khám & danh sách chuyên khoa.\n- 🩺 Phân tích triệu chứng ban đầu và gợi ý bác sĩ, gói khám phù hợp.\n\nHãy nhập câu hỏi hoặc chọn gợi ý bên dưới nhé!`,
      timestamp: new Date(),
    },
  ])

  // Khởi tạo Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        setSpeechSupported(true)
        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = false
        recognition.lang = "vi-VN"

        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript
          setInputMessage((prev) => (prev ? `${prev} ${transcript}` : transcript))
          setIsListening(false)
        }

        recognition.onerror = () => {
          setIsListening(false)
        }

        recognition.onend = () => {
          setIsListening(false)
        }

        recognitionRef.current = recognition
      }
    }
  }, [])

  const toggleListening = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch {
        setIsListening(false)
      }
    }
  }

  // Tự động cuộn xuống dưới cùng
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages, isOpen])

  // Lắng nghe sự kiện mở chat từ các nút bên ngoài
  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true)
    window.addEventListener("open-ai-chat", handleOpenChat)
    return () => window.removeEventListener("open-ai-chat", handleOpenChat)
  }, [])

  const handleSendMessage = async (textToSend?: string) => {
    const msg = (textToSend || inputMessage).trim()
    if (!msg || loading) return

    const userMessageId = `user_${Date.now()}`
    const botMessageId = `bot_${Date.now()}`

    // 1. Thêm tin nhắn của User
    setMessages((prev) => [
      ...prev,
      {
        id: userMessageId,
        sender: "user",
        text: msg,
        timestamp: new Date(),
      },
    ])

    setInputMessage("")
    setLoading(true)

    // 2. Tạo tin nhắn Bot rỗng để stream vào
    setMessages((prev) => [
      ...prev,
      {
        id: botMessageId,
        sender: "bot",
        text: "",
        isStreaming: true,
        timestamp: new Date(),
      },
    ])

    // 3. Gọi SSE Stream API
    await streamAiChatMessage(msg, sessionId, {
      onToken: (token: string) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  text: (m.text || "") + token,
                  isStreaming: true,
                }
              : m,
          ),
        )
      },
      onRecommendations: (data) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  payload: {
                    sessionId: sessionId || "",
                    sanitizedQuery: msg,
                    triage: data.triage,
                    recommendations: data.recommendations,
                  },
                }
              : m,
          ),
        )
      },
      onDone: (newSessionId: string) => {
        if (newSessionId) setSessionId(newSessionId)
        setMessages((prev) =>
          prev.map((m) => (m.id === botMessageId ? { ...m, isStreaming: false } : m)),
        )
        setLoading(false)
      },
      onError: (errMsg: string) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMessageId
              ? {
                  ...m,
                  text: m.text
                    ? m.text
                    : `⚠️ ${errMsg || "Hiện tại không thể phản hồi. Vui lòng thử lại sau ít phút hoặc liên hệ hotline 0767 305 619 để được hỗ trợ trực tiếp."}`,
                  isStreaming: false,
                }
              : m,
          ),
        )
        setLoading(false)
      },
    })
  }

  const handleResetChat = () => {
    setSessionId(undefined)
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        sender: "bot",
        text: `Đã làm mới phiên tư vấn! Bạn hãy nhập câu hỏi hoặc mô tả triệu chứng sức khỏe cần hỗ trợ nhé.`,
        timestamp: new Date(),
      },
    ])
  }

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
            aria-label="Tư vấn Y tế VitaCare"
            title="Tư vấn Y tế VitaCare"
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


      {/* 2. Chat Modal Panel (Khung chat chuẩn y tế, tinh tế, hiện đại) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-20 right-4 sm:bottom-24 sm:right-9 z-[100000] flex h-[520px] max-h-[72vh] w-[92vw] sm:w-[410px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-50 shadow-2xl"
          >

            {/* Clean Modern Header */}
            <div className="flex items-center justify-between border-b border-emerald-800/10 bg-emerald-700 px-4 py-3 text-white">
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
                    Tư vấn Y tế VitaCare
                  </h3>
                  <p className="text-[11px] text-emerald-100/90 mt-0.5 flex items-center gap-1.5 font-normal">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                    Trực tuyến 24/7 · Hỗ trợ đặt khám
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Làm mới đoạn chat"
                  className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Đóng cửa sổ"
                  className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/15 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Message Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {messages.map((msg) => (
                <AiMessageItem key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>


            {/* Quick Suggestions Pills */}
            <div className="border-t border-slate-200/80 bg-white/80 px-3.5 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5 pl-0.5">
                Câu hỏi thường gặp:
              </p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {QUICK_SUGGESTIONS.map((sug, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={loading}
                    onClick={() => handleSendMessage(sug)}
                    className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-800 transition disabled:opacity-50 shadow-2xs cursor-pointer"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSendMessage()
              }}
              className="border-t border-slate-200 bg-white p-3 flex items-center gap-2"
            >
              {/* Voice input button */}
              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition cursor-pointer ${
                    isListening
                      ? "bg-red-500 text-white animate-pulse shadow-xs"
                      : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  }`}
                  title={isListening ? "Đang lắng nghe... (bấm để dừng)" : "Nói câu hỏi bằng Micro"}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}

              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Nhập câu hỏi hoặc mô tả triệu chứng..."
                disabled={loading}
                className="flex-1 bg-slate-100/90 text-slate-800 placeholder-slate-400 rounded-full px-4 py-2 text-xs sm:text-sm focus:outline-none focus:ring-1.5 focus:ring-emerald-500 focus:bg-white transition"
              />

              <button
                type="submit"
                disabled={!inputMessage.trim() || loading}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Gửi"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            {/* Disclaimer Footer cố định ở đáy */}
            <div className="bg-slate-100/70 py-1.5 px-3 border-t border-slate-200/60 text-center text-[9.5px] text-slate-400">
              Thông tin tư vấn mang tính định hướng, không thay thế chẩn đoán trực tiếp của bác sĩ.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

