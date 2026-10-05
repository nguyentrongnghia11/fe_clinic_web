"use client"

import React, { useState, useMemo } from "react"
import { Stethoscope, Search, X, Check } from "lucide-react"
import {
  POPULAR_SYMPTOM_CHIPS,
  SYMPTOM_DICTIONARY,
  getSpecialtyIcon,
} from "../../data/symptomDictionary"

export interface SpecialtySelectionModalProps {
  isOpen: boolean
  onClose: () => void
  specialtyList: Array<{ id: string | number; name: string }>
  selectedSpecialtyId: string
  chooseSpecialty: (id: string, name: string) => void
  activeProfile?: any
}

export default function SpecialtySelectionModal({
  isOpen,
  onClose,
  specialtyList,
  selectedSpecialtyId,
  chooseSpecialty,
  activeProfile,
}: SpecialtySelectionModalProps) {
  const [specialtySearch, setSpecialtySearch] = useState("")

  // Profile age and gender for demographic tags
  const profileAge = useMemo(() => {
    if (!activeProfile?.dateOfBirth) return null
    const dob = new Date(activeProfile.dateOfBirth)
    if (Number.isNaN(dob.getTime())) return null
    return Math.abs(new Date(Date.now() - dob.getTime()).getUTCFullYear() - 1970)
  }, [activeProfile?.dateOfBirth])

  const profileGender = activeProfile?.gender || ""

  // Lọc chuyên khoa theo từ khóa hoặc triệu chứng
  const filteredSpecialties = useMemo(() => {
    const q = specialtySearch.trim().toLowerCase()
    if (!q) return specialtyList

    const matchedSymptomSpecialtyNames = new Set<string>()
    SYMPTOM_DICTIONARY.forEach((mapping) => {
      const match = mapping.keywords.some((kw) => kw.includes(q) || q.includes(kw))
      if (match) {
        specialtyList.forEach((s) => {
          if (s.name.toLowerCase().includes(mapping.specialtyKeyword)) {
            matchedSymptomSpecialtyNames.add(s.name)
          }
        })
      }
    })

    const symptomMatches: typeof specialtyList = []
    const directMatches: typeof specialtyList = []

    specialtyList.forEach((s) => {
      const nameLower = s.name.toLowerCase()
      if (matchedSymptomSpecialtyNames.has(s.name)) {
        symptomMatches.push(s)
      } else if (nameLower.includes(q)) {
        directMatches.push(s)
      }
    })

    if (symptomMatches.length > 0) {
      return [...symptomMatches, ...directMatches]
    }
    return directMatches
  }, [specialtyList, specialtySearch])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3 animate-in fade-in zoom-in-95 max-h-[85vh] sm:max-h-[560px] flex flex-col border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Stethoscope className="h-4 w-4 stroke-[2.2]" />
            </div>
            <h3 className="font-bold text-sm text-slate-900">
              Chọn Chuyên Khoa Khám
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Thanh tìm kiếm thông minh kết hợp triệu chứng */}
        <div className="shrink-0 space-y-1.5">
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none shrink-0" />
            <input
              type="text"
              placeholder="Tìm tên khoa hoặc triệu chứng (đau đầu, mắt, da...)"
              value={specialtySearch}
              onChange={(e) => setSpecialtySearch(e.target.value)}
              className="w-full pl-10 pr-9 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-emerald-600 focus:outline-none transition font-medium text-slate-800 placeholder:text-slate-400"
            />
            {specialtySearch && (
              <button
                type="button"
                onClick={() => setSpecialtySearch("")}
                className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dải gợi ý triệu chứng */}
          <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-0.5">
            <span className="text-[10px] font-semibold text-slate-400 shrink-0">
              Gợi ý:
            </span>
            {POPULAR_SYMPTOM_CHIPS.map((chip) => {
              const isActive = specialtySearch.toLowerCase() === chip.keyword.toLowerCase()
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setSpecialtySearch(isActive ? "" : chip.keyword)}
                  className={`shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-medium transition cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white font-semibold shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800"
                  }`}
                >
                  {chip.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Danh sách chuyên khoa */}
        <div className="flex-1 min-h-0 flex flex-col space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold px-1 shrink-0 pb-0.5">
            <span>Chuyên khoa ({filteredSpecialties.length})</span>
            <span className="text-[10px] text-slate-400 font-normal">Nhấn để chọn</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar pr-0.5">
            {filteredSpecialties.map((item) => {
              const Icon = getSpecialtyIcon(item.name)
              const isSelected = String(item.id) === String(selectedSpecialtyId)
              const isPediatric = profileAge !== null && profileAge < 15 && item.name.toLowerCase().includes("nhi")
              const isWomenHealth = profileGender === "FEMALE" && (item.name.toLowerCase().includes("sản") || item.name.toLowerCase().includes("phụ"))
              const isSeniorCare = profileAge !== null && profileAge >= 60 && (item.name.toLowerCase().includes("tim") || item.name.toLowerCase().includes("khớp") || item.name.toLowerCase().includes("lão"))
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    chooseSpecialty(String(item.id), item.name)
                    onClose()
                  }}
                  className={`group w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left transition text-xs font-semibold cursor-pointer ${
                    isSelected
                      ? "bg-emerald-50 text-emerald-900 font-bold"
                      : "hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <div
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-emerald-100/80 group-hover:text-emerald-700"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 stroke-[2]" />
                    </div>
                    <div className="min-w-0 flex items-center gap-2">
                      <span className="truncate block font-medium text-slate-800 group-hover:text-emerald-900">
                        {item.name}
                      </span>
                      {isPediatric && (
                        <span className="rounded bg-amber-100 text-amber-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                          Bé
                        </span>
                      )}
                      {isWomenHealth && (
                        <span className="rounded bg-pink-100 text-pink-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                          Phụ nữ
                        </span>
                      )}
                      {isSeniorCare && (
                        <span className="rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 shrink-0">
                          Người cao tuổi
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-emerald-600 stroke-[2.5] shrink-0 ml-1.5" />}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
