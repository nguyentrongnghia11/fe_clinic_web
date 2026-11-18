"use client"

import { MapPin, X, Check } from "lucide-react"

export interface BranchSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  appointmentBranches: any[]
  selectedBranchId: string
  chooseBranch: (branchId: string) => void
}

export default function BranchSelectionModal({
  isOpen,
  onClose,
  appointmentBranches,
  selectedBranchId,
  chooseBranch,
}: BranchSelectionModalProps) {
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

        <div className="max-h-72 overflow-y-auto space-y-2 custom-scrollbar">
          {appointmentBranches.map((branch) => {
            const isSelected = selectedBranchId === branch.id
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
