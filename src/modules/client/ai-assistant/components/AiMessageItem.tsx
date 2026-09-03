"use client"

import React from "react"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  Stethoscope,
  User,
  Package,
  ArrowRight,
  ShieldAlert,
  Info,
  Calendar,
  ChevronRight,
} from "lucide-react"
import type {
  AiChatResponsePayload,
  DoctorCardRecommendation,
  PackageCardRecommendation,
  SpecialtyRecommendation,
} from "../services/aiChatService"

type Props = {
  message: {
    id: string
    sender: "user" | "bot"
    text?: string
    payload?: AiChatResponsePayload
    isStreaming?: boolean
    timestamp: Date
  }
}

const money = (val: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val)

export default function AiMessageItem({ message }: Props) {
  const isUser = message.sender === "user"

  if (isUser) {
    return (
      <div className="flex justify-end mb-3">
        <div className="max-w-[85%] rounded-2xl rounded-tr-xs bg-emerald-600 px-3.5 py-2 text-[12.5px] sm:text-[13px] text-white shadow-xs">
          <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
          <span className="mt-0.5 block text-[9.5px] text-emerald-100/75 text-right font-medium">
            {message.timestamp.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>
      </div>
    )
  }

  const payload = message.payload
  const triage = payload?.triage
  const recommendations = payload?.recommendations

  // Khi bot đang suy nghĩ (chưa có chữ stream về)
  if (!message.text && !triage?.summary) {
    return (
      <div className="flex justify-start mb-3">
        <div className="flex gap-2 items-center">
          <div className="h-6 w-6 shrink-0 rounded-full border border-slate-200 bg-white p-0.5 shadow-2xs overflow-hidden">
            <img
              src="/imgs/logo/logo_favicon.png"
              alt="VitaCare"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="rounded-2xl rounded-tl-xs border border-slate-200/90 bg-white px-3.5 py-2 shadow-2xs flex items-center gap-1.5">
            <span className="text-[11.5px] text-slate-500 font-medium">Đang soạn câu trả lời</span>
            <span className="flex gap-1 items-center ml-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-bounce" />
            </span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-start mb-3.5">

      <div className="flex gap-2 max-w-[96%] sm:max-w-[92%]">
        {/* Bot Logo Avatar */}
        <div className="h-6 w-6 shrink-0 rounded-full border border-slate-200 bg-white p-0.5 shadow-2xs overflow-hidden mt-0.5">
          <img
            src="/imgs/logo/logo_favicon.png"
            alt="VitaCare"
            className="w-full h-full object-contain"
          />
        </div>

        <div className="space-y-2 min-w-0 flex-1">
          {/* Main Card */}
          <div className="rounded-2xl rounded-tl-xs border border-slate-200/90 bg-white p-3 sm:p-3.5 text-slate-800 shadow-2xs">
            {/* Cảnh báo cấp cứu (Emergency Banner) nếu có */}
            {triage?.isEmergency && (
              <div className="mb-2.5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-2 text-xs text-red-800">
                <ShieldAlert className="h-4 w-4 shrink-0 text-red-600 mt-0.5 animate-pulse" />
                <div className="space-y-0.5">
                  <p className="font-bold text-red-700 text-[11px]">Cảnh báo y tế cần lưu ý</p>
                  <p className="text-red-900 leading-relaxed text-[11.5px] font-medium">
                    {triage.emergencyReason ||
                      "Triệu chứng có dấu hiệu đáng chú ý. Bạn nên liên hệ hotline hoặc đến cơ sở y tế gần nhất để kiểm tra!"}
                  </p>
                </div>
              </div>
            )}

            {/* Nội dung tư vấn chính */}
            {message.text ? (
              <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed text-[12px] sm:text-[12.5px]">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
                    p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-4 space-y-1 my-1">{children}</ul>,
                    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  }}
                >
                  {message.text}
                </ReactMarkdown>
                {message.isStreaming && (
                  <span className="inline-block h-3 w-1.5 ml-1 bg-emerald-600 animate-pulse align-middle" />
                )}
              </div>
            ) : triage?.summary ? (
              <div className="space-y-2 text-[12px] sm:text-[12.5px] text-slate-700">
                <p className="leading-relaxed font-medium text-slate-900">{triage.summary}</p>

                {triage.possibleCauses && triage.possibleCauses.length > 0 && (
                  <div className="space-y-0.5">
                    <p className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider">
                      Nguyên nhân có thể liên quan:
                    </p>
                    <ul className="list-disc pl-3.5 space-y-0.5 text-[11.5px] text-slate-600">
                      {triage.possibleCauses.map((cause, idx) => (
                        <li key={idx}>{cause}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {triage.careAdvice && triage.careAdvice.length > 0 && (
                  <div className="space-y-0.5 pt-1.5 border-t border-slate-100">
                    <p className="text-[10.5px] font-semibold text-emerald-800 uppercase tracking-wider">
                      Hướng dẫn chăm sóc:
                    </p>
                    <ul className="list-disc pl-3.5 space-y-0.5 text-[11.5px] text-slate-600">
                      {triage.careAdvice.map((advice, idx) => (
                        <li key={idx}>{advice}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </div>




          {/* Action Cards: Chuyên khoa đề xuất */}
          {recommendations?.specialties && recommendations.specialties.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
                Chuyên khoa phù hợp:
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {recommendations.specialties.map((spec: SpecialtyRecommendation) => (
                  <Link
                    key={spec.id}
                    href={`/dat-lich?flow=specialty&specialtyId=${spec.id}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-emerald-700">
                        {spec.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {spec.description || "Khám & tư vấn"}
                      </p>
                    </div>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 text-xs group-hover:bg-emerald-600 group-hover:text-white transition">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Action Cards: Bác sĩ tiêu biểu */}
          {recommendations?.doctors && recommendations.doctors.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-emerald-600" />
                Bác sĩ chuyên khoa:
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {recommendations.doctors.map((doc: DoctorCardRecommendation) => (
                  <Link
                    key={doc.id}
                    href={`/dat-lich?flow=doctor&doctor=${doc.id}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-emerald-700">
                        {doc.title} {doc.fullName}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {doc.specialtyName} · {doc.branchName}
                      </p>
                      <p className="text-[10px] font-semibold text-emerald-700 mt-0.5">
                        {money(doc.consultationFee)}
                      </p>
                    </div>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-700 text-xs group-hover:bg-emerald-600 group-hover:text-white transition">
                      <Calendar className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Action Cards: Gói khám sức khỏe */}
          {recommendations?.packages && recommendations.packages.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-emerald-600" />
                Gói khám gợi ý:
              </p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {recommendations.packages.map((pkg: PackageCardRecommendation) => (
                  <Link
                    key={pkg.id}
                    href={`/dat-lich?flow=health-package&packageId=${pkg.id}`}
                    className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-2xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-emerald-700">
                        {pkg.name}
                      </p>
                      <p className="text-[11px] font-bold text-emerald-700 mt-0.5">
                        {money(pkg.price)}
                      </p>
                    </div>
                    <span className="flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md group-hover:bg-emerald-600 group-hover:text-white transition">
                      Đặt khám
                      <ChevronRight className="h-3 w-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
