"use client"

import React, { useState, useMemo } from "react"
import { MapPin, X, Compass, Check } from "lucide-react"
import { calculateBranchDistances } from "../../utils/locationDistanceHelper"

export interface BranchSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  appointmentBranches: any[]
  selectedBranchId: string
  chooseBranch: (branchId: string) => void
  activeProfile?: any
}

export default function BranchSelectionModal({
  isOpen,
  onClose,
  appointmentBranches,
  selectedBranchId,
  chooseBranch,
  activeProfile,
}: BranchSelectionModalProps) {
  const [customUserCoord, setCustomUserCoord] = useState<{ lat: number; lng: number } | null>(null)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsMessage, setGpsMessage] = useState("")

  const branchDistanceAnalysis = useMemo(() => {
    return calculateBranchDistances(activeProfile, appointmentBranches, customUserCoord)
  }, [activeProfile, appointmentBranches, customUserCoord])

  const nearestBranchId = branchDistanceAnalysis.nearestBranchId
  const distancesMap = branchDistanceAnalysis.distancesMap
  const patientDistrict = branchDistanceAnalysis.patientDistrict

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 border border-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600" />
            Chọn cơ sở y tế thăm khám
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-3 px-1 flex items-center justify-between gap-2 flex-wrap">
          <p className="text-[11px] text-slate-500">
            {patientDistrict ? (
              <>
                Khoảng cách tính từ địa chỉ: <strong className="text-slate-800">{patientDistrict}</strong>
              </>
            ) : (
              "Khoảng cách địa lý thực tế đến từng cơ sở"
            )}
          </p>
          <button
            type="button"
            onClick={() => {
              if (typeof navigator === "undefined" || !navigator.geolocation) {
                setGpsMessage("Trình duyệt không hỗ trợ GPS")
                return
              }
              setGpsLoading(true)
              setGpsMessage("")
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  setCustomUserCoord({ lat: pos.coords.latitude, lng: pos.coords.longitude })
                  setGpsLoading(false)
                  setGpsMessage("Đã cập nhật theo vị trí GPS thực tế")
                },
                () => {
                  setGpsLoading(false)
                  setGpsMessage("Không thể lấy vị trí GPS hiện tại")
                },
                { timeout: 5000 }
              )
            }}
            className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 hover:text-emerald-800 hover:underline cursor-pointer"
          >
            <Compass className="w-3 h-3" />
            <span>{gpsLoading ? "Đang định vị..." : "Lấy vị trí GPS"}</span>
          </button>
        </div>

        {gpsMessage && (
          <p className="text-[10px] text-emerald-700 font-medium px-1 mb-2 italic">
            {gpsMessage}
          </p>
        )}

        <div className="max-h-72 overflow-y-auto space-y-2 custom-scrollbar">
          {appointmentBranches.map((branch) => {
            const isSelected = selectedBranchId === branch.id
            const distInfo = distancesMap[branch.id]
            const isNearest = branch.id === nearestBranchId && distInfo?.distanceKm !== null
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  chooseBranch(branch.id)
                  onClose()
                }}
                className={`w-full flex items-start gap-3 p-3.5 rounded-lg transition text-left cursor-pointer ${
                  isSelected
                    ? "border border-emerald-500 bg-white text-slate-900 shadow-xs"
                    : "border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 text-slate-800"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg mt-0.5 ${
                    isSelected ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="block text-xs font-bold truncate">{branch.name}</span>
                    {distInfo && distInfo.distanceKm !== null && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${
                          isNearest
                            ? "bg-emerald-100 border-emerald-300 text-emerald-800 shadow-2xs"
                            : "bg-slate-100 border-slate-200 text-slate-600"
                        }`}
                      >
                        {isNearest ? `Gần bạn nhất (${distInfo.formattedDistance})` : `Cách ${distInfo.formattedDistance}`}
                      </span>
                    )}
                  </div>
                  {branch.address && (
                    <span className="block text-[10px] text-slate-500 mt-0.5 truncate">
                      {branch.address}
                    </span>
                  )}
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-emerald-600 shrink-0 stroke-[2.5] mt-1" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
