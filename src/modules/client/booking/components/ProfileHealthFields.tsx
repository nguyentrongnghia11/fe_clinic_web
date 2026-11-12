"use client"

import { HEALTH_OPTIONS, type ProfileHealthInfo } from "../models/profile-health.model"
import { useId } from "react"

type Props = {
  value: ProfileHealthInfo
  gender?: string | null
  onChange?: (patch: Partial<ProfileHealthInfo>) => void
}

const labels = {
  smokingStatus: "Hút thuốc lá",
  alcoholUse: "Sử dụng rượu bia",
  activityLevel: "Mức độ vận động",
  pregnancyStatus: "Tình trạng thai kỳ",
} as const

export default function ProfileHealthFields({ value, gender, onChange }: Props) {
  const groupId = useId()
  const radioClass = "h-3.5 w-3.5 shrink-0 accent-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
  const choiceClass = "inline-flex min-h-7 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-slate-700"
  const chipClass = (selected: boolean) => `px-2.5 py-1 rounded-lg text-[11px] font-medium transition cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${selected
    ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold"
    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`
  const selectField = (field: keyof typeof HEALTH_OPTIONS) => (
    <fieldset className="min-w-0 space-y-1.5" key={field}>
      <legend className="text-xs font-semibold text-slate-700">{labels[field]}</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
        {Object.entries(HEALTH_OPTIONS[field]).map(([key, label]) => (
          <label key={key} className={choiceClass}>
            <input type="radio" name={`${groupId}-${field}`} value={key} checked={value[field] === key}
              onChange={() => onChange?.({ [field]: key })} className={radioClass} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )

  if (!onChange) {
    const rows = Object.entries(labels).filter(([key]) => value[key as keyof typeof labels] && (key !== 'pregnancyStatus' || gender === 'FEMALE'))
    return <section className="space-y-3 border-t border-slate-200 pt-4">
      <h3 className="text-sm font-semibold text-slate-900">Thông tin sức khỏe bổ sung</h3>
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {rows.map(([key, label]) => <div key={key}><dt className="text-slate-500">{label}</dt><dd className="mt-1 text-slate-900">{(HEALTH_OPTIONS[key as keyof typeof labels] as Record<string, string>)[value[key as keyof typeof labels]!] || "Chưa rõ"}</dd></div>)}
        <div className="sm:col-span-2"><dt className="text-slate-500">Tiền sử gia đình</dt><dd className="mt-1 whitespace-pre-wrap break-words text-slate-900">{value.familyHistory || "Chưa cung cấp"}</dd></div>
        {gender === 'FEMALE' && value.isBreastfeeding != null && <div><dt className="text-slate-500">Đang cho con bú</dt><dd className="mt-1">{value.isBreastfeeding ? "Có" : "Không"}</dd></div>}
      </dl>
    </section>
  }

  const familySuggestions = ["Không ghi nhận", "Tim mạch", "Đái tháo đường", "Ung thư", "Đột quỵ"]
  const familyItems = (value.familyHistory || "").split(", ").filter(Boolean)
  const toggleFamily = (item: string) => {
    if (item === "Không ghi nhận" || item === "Chưa rõ") {
      onChange({ familyHistory: value.familyHistory === item ? "" : item })
      return
    }
    const items = familyItems.filter(v => v !== "Không ghi nhận" && v !== "Chưa rõ")
    onChange({ familyHistory: (items.includes(item) ? items.filter(v => v !== item) : [...items, item]).join(", ") })
  }

  return <div className="space-y-4">
    <div className="space-y-1.5">
      <label className="space-y-1 text-xs font-semibold text-slate-700 block">
        <span>Tiền sử bệnh trong gia đình</span>
        <textarea value={value.familyHistory ?? ""} onChange={e => onChange({ familyHistory: e.target.value })} maxLength={1000} rows={2}
          placeholder="Ví dụ: Bố mắc đái tháo đường, phát hiện khoảng 50 tuổi..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-emerald-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 resize-none" />
      </label>
      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
        <span className="text-[11px] text-slate-400 font-medium mr-1">Gợi ý chọn nhanh:</span>
        {familySuggestions.map(item => <button key={item} type="button" aria-pressed={familyItems.includes(item)}
          onClick={() => toggleFamily(item)} className={chipClass(familyItems.includes(item))}>{familyItems.includes(item) ? item : `+ ${item}`}</button>)}
      </div>
      <p className="text-[11px] text-slate-500 font-medium">Ghi thêm người thân mắc bệnh và tuổi phát hiện nếu biết. Đây là bệnh ở người thân, không phải bệnh của bạn.</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{selectField("smokingStatus")}{selectField("alcoholUse")}{selectField("activityLevel")}</div>
    {gender === "FEMALE" && <div className="space-y-3 border-t border-slate-200/80 pt-4">
      <p className="text-xs font-bold text-slate-900">Thai kỳ & cho con bú (tùy chọn)</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {selectField("pregnancyStatus")}
        <fieldset className="space-y-1.5">
          <legend className="text-xs font-semibold text-slate-700">Đang cho con bú</legend>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            {[{ label: "Có", value: true }, { label: "Không", value: false }].map(option => (
              <label key={option.label} className={choiceClass}>
                <input type="radio" name={`${groupId}-isBreastfeeding`} checked={value.isBreastfeeding === option.value}
                  onChange={() => onChange({ isBreastfeeding: option.value })} className={radioClass} />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <p className="text-[11px] text-slate-500 font-medium">Thông tin có thể thay đổi. Vui lòng xác nhận lại với cơ sở y tế khi đặt khám.</p>
    </div>}
  </div>
}
