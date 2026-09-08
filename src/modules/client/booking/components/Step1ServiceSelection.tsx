"use client"

import React, { useState, useMemo } from "react"
import {
  MapPin,
  Building2,
  Check,
  ChevronDown,
  Stethoscope,
  Search,
  Clock,
  BriefcaseMedical,
} from "lucide-react"
import type { BookingFlow } from "../utils/bookingHelpers"
import { getSpecialtyConfig, money, getDoctorName } from "../utils/bookingHelpers"
import type { Doctor, SpecialtyService } from "../services/bookingService"
import type { HealthPackage } from "@/modules/client/directory/types/directory.types"

export interface Step1ServiceSelectionProps {
  bookingFlow: BookingFlow
  facilityBranches: any[]
  healthPackageBranchId: string
  setHealthPackageBranchId: (id: string) => void
  healthPackage: HealthPackage | null
  setHealthPackage: (pkg: HealthPackage | null) => void
  setHealthPackageCode: (code: string) => void
  setDate: (d: string) => void
  setTime: (t: string) => void
  setHealthPackageScheduleId: (id: string) => void
  setError: (err: string) => void
  branchName: (id: string) => string
  facilityPackages: HealthPackage[]
  isFacilityFirst: boolean
  openBranchDropdown: boolean
  setOpenBranchDropdown: React.Dispatch<React.SetStateAction<boolean>>
  openSpecialtyDropdown: boolean
  setOpenSpecialtyDropdown: React.Dispatch<React.SetStateAction<boolean>>
  selectedBranchId: string
  appointmentBranches: any[]
  chooseBranch: (branchId: string) => void
  directory: any
  selectedSpecialtyId: string
  chooseSpecialty: (id: string, name: string) => void
  specialtyList: Array<{ id: string | number; name: string }>
  specialty: string
  showsDoctorPicker: boolean
  loadingDoctors: boolean
  pending: boolean
  doctors: Doctor[]
  filteredDoctors: Doctor[]
  doctor: Doctor | null
  chooseDoctor: (doc: Doctor) => void
  specialtyServices: SpecialtyService[]
  visibleSpecialtyServices: SpecialtyService[]
  specialtyService: SpecialtyService | null
  setSpecialtyService: (srv: SpecialtyService | null) => void
  setDoctor: React.Dispatch<React.SetStateAction<Doctor | null>>
}

export default function Step1ServiceSelection({
  bookingFlow,
  facilityBranches,
  healthPackageBranchId,
  setHealthPackageBranchId,
  healthPackage,
  setHealthPackage,
  setHealthPackageCode,
  setDate,
  setTime,
  setHealthPackageScheduleId,
  setError,
  branchName,
  facilityPackages,
  isFacilityFirst,
  openBranchDropdown,
  setOpenBranchDropdown,
  openSpecialtyDropdown,
  setOpenSpecialtyDropdown,
  selectedBranchId,
  appointmentBranches,
  chooseBranch,
  directory,
  selectedSpecialtyId,
  chooseSpecialty,
  specialtyList,
  specialty,
  showsDoctorPicker,
  loadingDoctors,
  pending,
  doctors,
  filteredDoctors,
  doctor,
  chooseDoctor,
  specialtyServices,
  visibleSpecialtyServices,
  specialtyService,
  setSpecialtyService,
  setDoctor,
}: Step1ServiceSelectionProps) {
  const [specialtySearch, setSpecialtySearch] = useState("")

  const filteredSpecialties = useMemo(() => {
    if (!specialtySearch.trim()) return specialtyList
    return specialtyList.filter((item) =>
      item.name.toLowerCase().includes(specialtySearch.toLowerCase())
    )
  }, [specialtyList, specialtySearch])

  return (
    <div className="space-y-7">
      {bookingFlow === "health-package" ? (
        <div className="grid gap-7 lg:grid-cols-[300px_1fr]">
          <aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
            <div className="border-b border-slate-100 pb-4 mb-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-emerald-600 shrink-0" />
                1. Chọn cơ sở y tế
              </h2>
              <p className="mt-1 text-xs text-slate-500">Chỉ hiển thị cơ sở đang có gói khám nhận đặt lịch.</p>
            </div>
            <div className="space-y-3">
              {facilityBranches.map((branch) => {
                const isSelected = healthPackageBranchId === branch.id
                return (
                  <button
                    type="button"
                    key={branch.id}
                    onClick={() => {
                      setHealthPackageBranchId(branch.id)
                      setHealthPackage(null)
                      setHealthPackageCode("")
                      setDate("")
                      setTime("")
                      setHealthPackageScheduleId("")
                      setError("")
                    }}
                    className={`w-full relative flex items-start gap-3 p-4 text-left transition-all duration-300 rounded-xl border ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/30 ring-2 ring-emerald-600/30 shadow-sm shadow-emerald-50"
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/30"
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-all duration-300 ${
                        isSelected ? "bg-emerald-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
                      }`}
                    >
                      <Building2 className="h-4.5 w-4.5 shrink-0" />
                    </div>
                    <div className="flex-1 min-w-0 pr-5">
                      <span className={`block text-xs font-bold transition-colors ${isSelected ? "text-emerald-950" : "text-slate-900"}`}>
                        {branch.name}
                      </span>
                      <span className={`mt-1 block text-[10px] leading-relaxed transition-colors line-clamp-2 ${isSelected ? "text-emerald-800/80" : "text-slate-500"}`}>
                        {branch.address || "Địa chỉ đang cập nhật"}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            {!facilityBranches.length && (
              <div className="border border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500 bg-slate-50/50">
                Chưa có cơ sở được cấu hình gói khám.
              </div>
            )}
          </aside>
          <section className="border border-slate-200 bg-white p-5">
            <div className="mb-5">
              <h2 className="font-semibold text-slate-950">2. Chọn gói khám</h2>
              <p className="mt-1 text-xs text-slate-500">
                {healthPackageBranchId
                  ? `Các gói đang áp dụng tại ${branchName(healthPackageBranchId)}.`
                  : "Vui lòng chọn cơ sở trước để xem các gói phù hợp."}
              </p>
            </div>
            {healthPackageBranchId ? (
              facilityPackages.length ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {facilityPackages.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => {
                        setHealthPackage(item)
                        setHealthPackageCode(item.code)
                        setDate("")
                        setTime("")
                        setHealthPackageScheduleId("")
                        setError("")
                      }}
                      className={`min-h-36 border p-5 text-left transition-all duration-200 rounded-xl ${
                        healthPackage?.id === item.id
                          ? "border-slate-900 bg-slate-50/50 ring-1 ring-slate-900 shadow-sm text-slate-950 font-semibold"
                          : "border-slate-200 bg-white hover:border-slate-350 hover:bg-slate-50/30"
                      }`}
                    >
                      <span className="block font-semibold text-slate-950">{item.name}</span>
                      <span className="mt-2 line-clamp-2 block text-xs leading-5 text-slate-500">
                        {item.description || (Array.isArray(item.items) && item.items.length > 0 ? item.items.slice(0, 3).map((entry: any) => entry.medicalService.name).join(" · ") : "Gói khám sức khỏe toàn diện")}
                      </span>
                      <span className="mt-4 block font-bold text-green-700">{money(Number(item.price))}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  Cơ sở này chưa có gói khám đang hoạt động.
                </p>
              )
            ) : (
              <div className="border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-500">
                Danh sách gói khám sẽ hiển thị sau khi bạn chọn cơ sở.
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          {/* THANH CHỌN NHANH TRÊN CÙNG: CHUYÊN KHOA & CƠ SỞ (TINH GỌN, KHÔNG ĐÓNG KHUNG) */}
          <div className="relative z-30">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {/* DROP-DOWN 1: CHUYÊN KHOA (hoặc CƠ SỞ nếu isFacilityFirst) */}
              {isFacilityFirst ? (
                /* Facility first: 1. Branch */
                <div className="relative">
                  <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    1. Cơ sở y tế thăm khám
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenBranchDropdown(!openBranchDropdown)
                      setOpenSpecialtyDropdown(false)
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                      openBranchDropdown
                        ? "border-emerald-600 ring-2 ring-emerald-100 bg-emerald-50/20"
                        : selectedBranchId
                        ? "border-slate-300 bg-white hover:border-emerald-400"
                        : "border-dashed border-slate-300 bg-slate-50/60 hover:bg-white hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selectedBranchId ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <MapPin className="h-4 w-4 shrink-0" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-slate-900 truncate">
                          {selectedBranchId ? branchName(selectedBranchId) : "Chọn cơ sở..."}
                        </span>
                        <span className="block text-[10px] text-slate-500 truncate">
                          {selectedBranchId
                            ? directory?.branches?.find((b: any) => b.id === selectedBranchId)?.address || "Nhấn để đổi cơ sở khác"
                            : `${appointmentBranches.length} cơ sở khả dụng`}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${openBranchDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                  </button>

                  {openBranchDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setOpenBranchDropdown(false)} />
                      <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl max-h-72 overflow-y-auto space-y-1 animate-in fade-in slide-in-from-top-1">
                        {appointmentBranches.map((branch) => {
                          const isSelected = selectedBranchId === branch.id
                          return (
                            <button
                              type="button"
                              key={branch.id}
                              onClick={() => {
                                chooseBranch(branch.id)
                                setOpenBranchDropdown(false)
                                if (!selectedSpecialtyId) setOpenSpecialtyDropdown(true)
                              }}
                              className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                                isSelected
                                  ? "border-emerald-600 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-600/20"
                                  : "border-transparent hover:bg-slate-50 hover:border-slate-200"
                              }`}
                            >
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                                  isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                              </div>
                              <div className="flex-1 min-w-0 pr-2">
                                <span className={`block text-xs font-bold truncate ${isSelected ? "text-emerald-950" : "text-slate-900"}`}>
                                  {branch.name}
                                </span>
                                {branch.address && (
                                  <span className="block text-[10px] text-slate-500 truncate mt-0.5">{branch.address}</span>
                                )}
                              </div>
                              {isSelected && <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5] mt-1" />}
                            </button>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* Default: 1. Specialty */
                <div className="relative">
                  <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    1. Chuyên khoa khám bệnh
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenSpecialtyDropdown(!openSpecialtyDropdown)
                      setOpenBranchDropdown(false)
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                      openSpecialtyDropdown
                        ? "border-emerald-600 ring-2 ring-emerald-100 bg-emerald-50/20"
                        : selectedSpecialtyId
                        ? "border-slate-300 bg-white hover:border-emerald-400"
                        : "border-dashed border-slate-300 bg-slate-50/60 hover:bg-white hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selectedSpecialtyId ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {selectedSpecialtyId ? (
                          (() => {
                            const Icon = getSpecialtyConfig(specialty).icon
                            return <Icon className="h-4 w-4 shrink-0" />
                          })()
                        ) : (
                          <Stethoscope className="h-4 w-4 shrink-0" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-slate-900 truncate">
                          {specialty || "Chọn chuyên khoa..."}
                        </span>
                        <span className="block text-[10px] text-slate-500 truncate">
                          {selectedSpecialtyId ? "Nhấn để đổi chuyên khoa khác" : `${specialtyList.length} chuyên khoa khả dụng`}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${openSpecialtyDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                  </button>

                  {openSpecialtyDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setOpenSpecialtyDropdown(false)} />
                      <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl max-h-80 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-1">
                        <div className="relative mb-2 shrink-0">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <input
                            type="text"
                            autoFocus
                            value={specialtySearch}
                            onChange={(e) => setSpecialtySearch(e.target.value)}
                            placeholder="Tìm kiếm chuyên khoa..."
                            className="w-full pl-8 pr-7 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                          />
                          {specialtySearch && (
                            <button
                              type="button"
                              onClick={() => setSpecialtySearch("")}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        <div className="overflow-y-auto pr-1 space-y-1 scrollbar-thin">
                          {filteredSpecialties.map((item) => {
                            const id = String(item.id)
                            const isSelected = selectedSpecialtyId === id
                            const config = getSpecialtyConfig(item.name)
                            const IconComp = config.icon
                            return (
                              <button
                                type="button"
                                key={item.id}
                                onClick={() => {
                                  chooseSpecialty(id, item.name)
                                  setOpenSpecialtyDropdown(false)
                                  if (!selectedBranchId) setOpenBranchDropdown(true)
                                }}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all border ${
                                  isSelected
                                    ? "border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs ring-1 ring-emerald-600/20"
                                    : "border-transparent hover:bg-slate-50 text-slate-700 font-medium"
                                }`}
                              >
                                <div
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  <IconComp className="h-4 w-4 shrink-0" />
                                </div>
                                <span className="flex-1 text-xs truncate">{item.name}</span>
                                {isSelected && <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5]" />}
                              </button>
                            )
                          })}
                          {filteredSpecialties.length === 0 && (
                            <p className="text-xs text-slate-400 py-4 text-center">Không tìm thấy chuyên khoa phù hợp.</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* DROP-DOWN 2: CƠ SỞ (hoặc CHUYÊN KHOA nếu isFacilityFirst) */}
              {isFacilityFirst ? (
                /* Facility first: 2. Specialty */
                <div className="relative">
                  <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    2. Chuyên khoa khám bệnh
                  </label>
                  <button
                    type="button"
                    disabled={!selectedBranchId}
                    onClick={() => {
                      setOpenSpecialtyDropdown(!openSpecialtyDropdown)
                      setOpenBranchDropdown(false)
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      openSpecialtyDropdown
                        ? "border-emerald-600 ring-2 ring-emerald-100 bg-emerald-50/20"
                        : selectedSpecialtyId
                        ? "border-slate-300 bg-white hover:border-emerald-400"
                        : "border-dashed border-slate-300 bg-slate-50/60 hover:bg-white hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selectedSpecialtyId ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Stethoscope className="h-4 w-4 shrink-0" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-slate-900 truncate">
                          {selectedSpecialtyId ? specialty : !selectedBranchId ? "Chọn cơ sở trước" : "Chọn chuyên khoa..."}
                        </span>
                        <span className="block text-[10px] text-slate-500 truncate">
                          {selectedSpecialtyId ? "Nhấn để đổi chuyên khoa khác" : "Xem chuyên khoa của cơ sở"}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${openSpecialtyDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                  </button>

                  {openSpecialtyDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setOpenSpecialtyDropdown(false)} />
                      <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl max-h-80 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-1">
                        <div className="relative mb-2 shrink-0">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                          <input
                            type="text"
                            autoFocus
                            value={specialtySearch}
                            onChange={(e) => setSpecialtySearch(e.target.value)}
                            placeholder="Tìm kiếm chuyên khoa..."
                            className="w-full pl-8 pr-7 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                          />
                          {specialtySearch && (
                            <button
                              type="button"
                              onClick={() => setSpecialtySearch("")}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                            >
                              ×
                            </button>
                          )}
                        </div>

                        <div className="overflow-y-auto pr-1 space-y-1 scrollbar-thin">
                          {filteredSpecialties.map((item) => {
                            const id = String(item.id)
                            const isSelected = selectedSpecialtyId === id
                            const config = getSpecialtyConfig(item.name)
                            const IconComp = config.icon
                            return (
                              <button
                                type="button"
                                key={item.id}
                                onClick={() => {
                                  chooseSpecialty(id, item.name)
                                  setOpenSpecialtyDropdown(false)
                                }}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all border ${
                                  isSelected
                                    ? "border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs ring-1 ring-emerald-600/20"
                                    : "border-transparent hover:bg-slate-50 text-slate-700 font-medium"
                                }`}
                              >
                                <div
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                    isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  <IconComp className="h-4 w-4 shrink-0" />
                                </div>
                                <span className="flex-1 text-xs truncate">{item.name}</span>
                                {isSelected && <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5]" />}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* Default: 2. Branch */
                <div className="relative">
                  <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    2. Cơ sở y tế thăm khám
                  </label>
                  <button
                    type="button"
                    disabled={!selectedSpecialtyId}
                    onClick={() => {
                      setOpenBranchDropdown(!openBranchDropdown)
                      setOpenSpecialtyDropdown(false)
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      openBranchDropdown
                        ? "border-emerald-600 ring-2 ring-emerald-100 bg-emerald-50/20"
                        : selectedBranchId
                        ? "border-slate-300 bg-white hover:border-emerald-400"
                        : "border-dashed border-slate-300 bg-slate-50/60 hover:bg-white hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          selectedBranchId ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <MapPin className="h-4 w-4 shrink-0" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-bold text-slate-900 truncate">
                          {selectedBranchId ? branchName(selectedBranchId) : !selectedSpecialtyId ? "Chọn chuyên khoa trước" : "Chọn cơ sở..."}
                        </span>
                        <span className="block text-[10px] text-slate-500 truncate">
                          {selectedBranchId
                            ? directory?.branches?.find((b: any) => b.id === selectedBranchId)?.address || "Nhấn để đổi cơ sở khác"
                            : `${appointmentBranches.length} cơ sở tiếp nhận`}
                        </span>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${openBranchDropdown ? "rotate-180 text-emerald-600" : ""}`} />
                  </button>

                  {openBranchDropdown && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setOpenBranchDropdown(false)} />
                      <div className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl max-h-72 overflow-y-auto space-y-1 animate-in fade-in slide-in-from-top-1">
                        {appointmentBranches.map((branch) => {
                          const isSelected = selectedBranchId === branch.id
                          return (
                            <button
                              type="button"
                              key={branch.id}
                              onClick={() => {
                                chooseBranch(branch.id)
                                setOpenBranchDropdown(false)
                              }}
                              className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                                isSelected
                                  ? "border-emerald-600 bg-emerald-50/70 shadow-xs ring-1 ring-emerald-600/20"
                                  : "border-transparent hover:bg-slate-50 hover:border-slate-200"
                              }`}
                            >
                              <div
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                                  isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
                                }`}
                              >
                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                              </div>
                              <div className="flex-1 min-w-0 pr-2">
                                <span className={`block text-xs font-bold truncate ${isSelected ? "text-emerald-950" : "text-slate-900"}`}>
                                  {branch.name}
                                </span>
                                {branch.address && (
                                  <span className="block text-[10px] text-slate-500 truncate mt-0.5">{branch.address}</span>
                                )}
                              </div>
                              {isSelected && <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5] mt-1" />}
                            </button>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* KHU VỰC CHÍNH BÊN DƯỚI: DANH SÁCH DỊCH VỤ KHÁM HOẶC BÁC SĨ (TINH GỌN, KHÔNG ĐÓNG KHUNG) */}
          <section className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                <span>{showsDoctorPicker ? "Chọn bác sĩ phụ trách" : "Chọn dịch vụ khám"}</span>
                <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-slate-400 font-medium">
                {showsDoctorPicker ? `${filteredDoctors.length} bác sĩ sẵn sàng` : `${visibleSpecialtyServices.length} gói dịch vụ`}
              </span>
            </div>

            {/* Content Area */}
            <div>
              {!selectedSpecialtyId || !selectedBranchId ? (
                <div className="flex items-center justify-center gap-2.5 py-6 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center">
                  <Stethoscope className="h-4 w-4 text-slate-400 shrink-0" />
                  <p className="text-xs text-slate-500 font-medium">
                    Vui lòng chọn Chuyên khoa & Cơ sở ở trên để xem danh sách {showsDoctorPicker ? "bác sĩ" : "dịch vụ"}.
                  </p>
                </div>
              ) : showsDoctorPicker ? (
                /* Doctor list */
                loadingDoctors || (pending && !doctors.length) ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                    ))}
                  </div>
                ) : filteredDoctors.length ? (
                  <div className="grid gap-2 sm:grid-cols-2 max-h-56 overflow-y-auto pr-0.5 custom-scrollbar">
                    {filteredDoctors.map((item) => {
                      const isSelected = doctor?.id === item.id
                      const initials = item.displayName.trim().split(" ").slice(-1)[0]?.[0] ?? "BS"
                      return (
                        <button
                          key={`${item.id}-${item.branchId}`}
                          type="button"
                          onClick={() => chooseDoctor(item)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-50/60 shadow-2xs ring-1 ring-emerald-600/30"
                              : "border-slate-200 bg-white hover:border-emerald-400 hover:bg-slate-50/50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-2">
                            <div
                              className={`grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full font-bold text-xs ${
                                isSelected ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {item.avatarUrl ? (
                                <img src={item.avatarUrl} alt="" className="h-full w-full object-cover" />
                              ) : (
                                initials
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4 className="text-xs font-bold text-slate-900 truncate">BS. {item.displayName}</h4>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[11px] font-black text-emerald-700">{money(item.consultationFee)}</span>
                                {item.experienceYears !== null && (
                                  <span className="text-[10px] text-slate-400">{item.experienceYears} năm KN</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all ${
                              isSelected ? "bg-emerald-600 text-white shadow-xs" : "border border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 py-4 px-3 text-center text-xs text-slate-500">
                    Chưa có bác sĩ khả dụng cho chuyên khoa này tại cơ sở đã chọn.
                  </div>
                )
              ) : (
                /* Specialty Services list */
                pending && !specialtyServices.length ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                    ))}
                  </div>
                ) : visibleSpecialtyServices.length > 0 ? (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {visibleSpecialtyServices.map((service) => {
                      const isSelected = specialtyService?.id === service.id
                      return (
                        <button
                          type="button"
                          key={service.id}
                          onClick={() => {
                            setSpecialtyService(service)
                            setDoctor((current: Doctor | null) => (current ? { ...current, consultationFee: service.price } : current))
                          }}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            isSelected
                              ? "border-emerald-600 bg-emerald-50/60 shadow-2xs ring-1 ring-emerald-600/30"
                              : "border-slate-200 bg-white hover:border-emerald-400 hover:bg-slate-50/50"
                          }`}
                        >
                          <div className="min-w-0 flex-1 pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className={`text-xs font-bold truncate ${isSelected ? "text-emerald-950" : "text-slate-900"}`}>
                                {service.name}
                              </span>
                              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
                                • {service.durationMin}p
                              </span>
                            </div>
                            <span className="text-xs font-black text-emerald-700 block mt-0.5">
                              {money(service.price)}
                            </span>
                          </div>
                          <div
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all ${
                              isSelected ? "bg-emerald-600 text-white shadow-xs" : "border border-slate-300 bg-white"
                            }`}
                          >
                            {isSelected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/50 py-4 px-3 text-center text-xs text-amber-700">
                    Chuyên khoa này tại cơ sở đã chọn chưa có dịch vụ phù hợp.
                  </div>
                )
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
