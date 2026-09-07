"use client"

import { useState, useMemo } from "react"
import { Stethoscope, Search, Check, ChevronRight, X } from "lucide-react"

interface SymptomMapping {
  keywords: string[]
  specialtyName: string
  label: string
  description: string
  urgency?: "normal" | "urgent"
}

// Từ điển ánh xạ triệu chứng y khoa đời thường sang Chuyên khoa phòng khám
const SYMPTOM_DICTIONARY: SymptomMapping[] = [
  {
    keywords: ["ợ chua", "o chua", "dạ dày", "da day", "trào ngược", "trao nguoc", "đau bụng trên", "chướng bụng", "chuong bung", "buồn nôn", "tiêu hóa", "tieu hoa", "đi ngoài", "viêm loét"],
    specialtyName: "Tiêu hóa - Gan mật",
    label: "Ợ chua, đau dạ dày, trào ngược",
    description: "Các vấn đề về đường tiêu hóa, dạ dày, đại tràng và gan mật.",
  },
  {
    keywords: ["đau ngực", "dau nguc", "tức ngực", "tuc nguc", "hồi hộp", "tim đập nhanh", "tim dap nhanh", "khó thở khi gắng sức", "huyết áp", "huyet ap", "tim mạch", "tim mach"],
    specialtyName: "Tim mạch",
    label: "Đau tức ngực, hồi hộp, tim đập nhanh",
    description: "Tầm soát bệnh lý mạch vành, huyết áp, loạn nhịp tim.",
    urgency: "urgent",
  },
  {
    keywords: ["khớp", "khop", "gối", "goi", "đau lưng", "dau lung", "cột sống", "cot song", "thoát vị", "thoat vi", "mỏi gối", "tê bì chân tay", "xương khớp", "xuong khop"],
    specialtyName: "Cơ Xương Khớp",
    label: "Đau khớp gối, đau lưng, tê mỏi",
    description: "Chẩn đoán thoái hóa khớp, cột sống, đau dây thần kinh tọa.",
  },
  {
    keywords: ["mẩn ngứa", "man ngua", "dị ứng", "di ung", "mề đay", "me day", "mụn", "mun", "viêm da", "rụng tóc", "rung toc", "nấm da", "da liễu", "da lieu"],
    specialtyName: "Da liễu",
    label: "Mẩn ngứa, phát ban, viêm da, mụn",
    description: "Điều trị các bệnh ngoài da, dị ứng tiếp xúc, chăm sóc da liễu.",
  },
  {
    keywords: ["đau đầu", "dau dau", "chóng mặt", "chong mat", "hoa mắt", "mất ngủ", "mat ngu", "đau nửa đầu", "suy giảm trí nhớ", "rối loạn tiền đình", "thần kinh"],
    specialtyName: "Thần kinh",
    label: "Đau nửa đầu, chóng mặt, mất ngủ",
    description: "Khám và điều trị đau đầu mạn tính, tiền đình, mất ngủ.",
  },
  {
    keywords: ["chậm kinh", "cham kinh", "đau bụng kinh", "khi hư", "phụ khoa", "phu khoa", "thai", "sinh sản", "rong kinh", "sản phụ khoa"],
    specialtyName: "Sản - Phụ khoa",
    label: "Khám thai, rối loạn kinh nguyệt, phụ khoa",
    description: "Chăm sóc sức khỏe sinh sản, tầm soát phụ khoa định kỳ.",
  },
  {
    keywords: ["bé sốt", "be sot", "trẻ em", "tre em", "biếng ăn", "bieng an", "ho sốt ở bé", "tiêu chảy ở trẻ", "nhi khoa", "tiêm chủng"],
    specialtyName: "Nhi khoa",
    label: "Trẻ sốt, ho, biếng ăn, khám tổng quát cho bé",
    description: "Chăm sóc và điều trị chuyên sâu cho trẻ sơ sinh và trẻ nhỏ.",
  },
  {
    keywords: ["ho", "sốt", "sot", "sổ mũi", "so mui", "viêm họng", "viem hong", "đau họng", "nghẹt mũi", "ù tai", "u tai", "tai mũi họng"],
    specialtyName: "Tai Mũi Họng",
    label: "Ho, đau rát họng, sổ mũi, nghẹt mũi",
    description: "Khám nội soi tai mũi họng, điều trị viêm xoang, viêm họng.",
  },
  {
    keywords: ["mờ mắt", "mo mat", "nhức mắt", "nhuc mat", "chảy nước mắt", "cận thị", "can thi", "đỏ mắt", "khô mắt", "mắt"],
    specialtyName: "Mắt",
    label: "Mờ mắt, nhức mắt, khô mắt, đo thị lực",
    description: "Đo khúc xạ, khám và điều trị các bệnh lý về giác mạc và đáy mắt.",
  },
]

// Các chip triệu chứng phổ biến gợi ý nhanh
const POPULAR_SYMPTOM_CHIPS = [
  "Ợ chua, đau dạ dày",
  "Đau tức ngực, tim đập nhanh",
  "Đau khớp gối, mỏi lưng",
  "Đau nửa đầu, chóng mặt",
  "Mẩn ngứa, dị ứng da",
  "Khám cho trẻ em",
]

interface SmartSymptomSearchProps {
  specialtyList: Array<{ id: string | number; name: string }>
  onSelectSpecialty: (specialtyId: string, specialtyName: string) => void
  currentSpecialtyName?: string
}

export default function SmartSymptomSearch({
  specialtyList,
  onSelectSpecialty,
  currentSpecialtyName,
}: SmartSymptomSearchProps) {
  const [query, setQuery] = useState("")
  const [isFocused, setIsFocused] = useState(false)
  const [selectedMatch, setSelectedMatch] = useState<string | null>(null)

  // Matching logic
  const matchedSpecialties = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []

    const matches: Array<{
      specialty: { id: string; name: string }
      mapping: SymptomMapping
      score: number
    }> = []

    SYMPTOM_DICTIONARY.forEach((mapping) => {
      // Check if query matches keywords
      const matchedKeyword = mapping.keywords.some((kw) => kw.includes(q) || q.includes(kw))
      if (matchedKeyword) {
        // Find matching specialty in directory
        const spec = specialtyList.find((s) =>
          s.name.toLowerCase().includes(mapping.specialtyName.toLowerCase()) ||
          mapping.specialtyName.toLowerCase().includes(s.name.toLowerCase())
        )
        if (spec) {
          matches.push({
            specialty: { id: String(spec.id), name: spec.name },
            mapping,
            score: mapping.keywords.some((kw) => kw === q) ? 2 : 1,
          })
        }
      }
    })

    // Also check direct specialty names
    specialtyList.forEach((spec) => {
      if (spec.name.toLowerCase().includes(q) && !matches.some((m) => m.specialty.id === String(spec.id))) {
        matches.push({
          specialty: { id: String(spec.id), name: spec.name },
          mapping: {
            keywords: [spec.name.toLowerCase()],
            specialtyName: spec.name,
            label: `Chuyên khoa ${spec.name}`,
            description: `Khám và điều trị thuộc khoa ${spec.name}`,
          },
          score: 1,
        })
      }
    })

    return matches.sort((a, b) => b.score - a.score)
  }, [query, specialtyList])

  const handleChoose = (specialtyId: string, specialtyName: string, label: string) => {
    onSelectSpecialty(specialtyId, specialtyName)
    setSelectedMatch(label)
    setQuery("")
    setIsFocused(false)
  }

  return (
    <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-b from-[#f7fdf9] to-white p-3.5 sm:p-4 shadow-2xs space-y-3">
      {/* Header with smart AI badge */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-2xs">
            <Stethoscope className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-extrabold text-emerald-950 uppercase tracking-wider">
            Tìm Chuyên Khoa Theo Triệu Chứng
          </span>
          <span className="hidden sm:inline-flex rounded-full bg-emerald-100/70 border border-emerald-300/60 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
            Tự động gợi ý
          </span>
        </div>

        {selectedMatch && currentSpecialtyName && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 animate-in fade-in">
            <Check className="h-3 w-3 text-emerald-600 stroke-[3]" />
            <span>Đã định tuyến: <strong>{currentSpecialtyName}</strong></span>
            <button
              type="button"
              onClick={() => setSelectedMatch(null)}
              className="text-slate-400 hover:text-slate-600 ml-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-emerald-700/60 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder="Mô tả triệu chứng (ví dụ: ợ chua, đau khớp gối, tức ngực, nổi mẩn, đau đầu...)"
            className="w-full rounded-xl border border-emerald-200 bg-white pl-10 pr-9 py-2 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 shadow-2xs transition"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 p-1 rounded-md text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Suggestions */}
        {query && isFocused && (
          <div className="absolute top-full left-0 right-0 mt-1.5 z-40 bg-white rounded-2xl border border-emerald-200 shadow-xl p-2 space-y-1 max-h-72 overflow-y-auto animate-in fade-in zoom-in-98">
            {matchedSpecialties.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                Chưa tìm thấy chuyên khoa khớp với triệu chứng này. Bạn có thể chọn trực tiếp từ danh sách chuyên khoa bên dưới.
              </div>
            ) : (
              matchedSpecialties.map(({ specialty, mapping }) => (
                <button
                  key={specialty.id}
                  type="button"
                  onClick={() => handleChoose(specialty.id, specialty.name, mapping.label)}
                  className="w-full flex items-start justify-between gap-3 p-2.5 rounded-xl text-left hover:bg-emerald-50/70 transition group cursor-pointer border border-transparent hover:border-emerald-200"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-950">
                        {mapping.label}
                      </span>
                      <span className="rounded-md bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        Khoa {specialty.name}
                      </span>
                      {mapping.urgency === "urgent" && (
                        <span className="rounded-md bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[9px] font-bold text-rose-700">
                          Khuyên khám sớm
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                      {mapping.description}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition shrink-0 mt-1" />
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {/* Popular quick chips */}
      {!query && (
        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
          <span className="text-[10px] font-semibold text-slate-400">Triệu chứng phổ biến:</span>
          {POPULAR_SYMPTOM_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQuery(chip.split(",")[0].trim())
                setIsFocused(true)
              }}
              className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800 transition cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
