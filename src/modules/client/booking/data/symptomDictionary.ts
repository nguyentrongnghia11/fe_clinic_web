import {
  Stethoscope,
  Sparkles,
  Wind,
  Eye,
  Smile,
  Heart,
  Baby,
  Zap,
  Activity,
  type LucideIcon,
} from "lucide-react"

export const POPULAR_SYMPTOM_CHIPS = [
  { label: "Ợ chua, dạ dày", keyword: "ợ chua" },
  { label: "Đau tức ngực", keyword: "đau ngực" },
  { label: "Đau khớp gối", keyword: "khớp" },
  { label: "Đau nửa đầu", keyword: "đau đầu" },
  { label: "Mẩn ngứa da", keyword: "mẩn ngứa" },
  { label: "Bé sốt, ho", keyword: "bé sốt" },
  { label: "Mờ mắt", keyword: "mắt" },
  { label: "Khám phụ khoa", keyword: "phụ khoa" },
]

export const SYMPTOM_DICTIONARY = [
  { keywords: ["ợ chua", "o chua", "dạ dày", "da day", "trào ngược", "trao nguoc", "tiêu hóa", "đau bụng", "gan", "mật"], specialtyKeyword: "tiêu hóa" },
  { keywords: ["đau ngực", "dau nguc", "tức ngực", "tuc nguc", "tim", "huyết áp", "hồi hộp"], specialtyKeyword: "tim" },
  { keywords: ["khớp", "khop", "gối", "lưng", "xương", "cột sống", "chấn thương", "chỉnh hình"], specialtyKeyword: "khớp" },
  { keywords: ["mẩn ngứa", "man ngua", "dị ứng", "mụn", "da", "viêm da", "rụng tóc"], specialtyKeyword: "da" },
  { keywords: ["đau đầu", "dau dau", "chóng mặt", "mất ngủ", "thần kinh", "tiền đình"], specialtyKeyword: "thần kinh" },
  { keywords: ["phụ khoa", "thai", "sản", "kinh nguyệt"], specialtyKeyword: "sản" },
  { keywords: ["bé sốt", "trẻ em", "nhi", "biếng ăn", "sốt ở bé"], specialtyKeyword: "nhi" },
  { keywords: ["ho", "sốt", "họng", "tai", "mũi", "xoang"], specialtyKeyword: "tai" },
  { keywords: ["mờ mắt", "mắt", "nhức mắt", "cận thị"], specialtyKeyword: "mắt" },
  { keywords: ["hô hấp", "phổi", "khó thở"], specialtyKeyword: "hô hấp" },
  { keywords: ["răng", "hàm", "mặt"], specialtyKeyword: "răng" },
]

export const getSpecialtyIcon = (name: string): LucideIcon => {
  const lower = (name || "").toLowerCase()
  if (lower.includes("da liễu") || lower.includes("da")) return Sparkles
  if (lower.includes("hô hấp") || lower.includes("phổi")) return Wind
  if (lower.includes("mắt")) return Eye
  if (lower.includes("răng") || lower.includes("hàm") || lower.includes("mặt")) return Smile
  if (lower.includes("tim")) return Heart
  if (lower.includes("nhi")) return Baby
  if (lower.includes("thần kinh") || lower.includes("não")) return Zap
  if (lower.includes("tai") || lower.includes("mũi") || lower.includes("họng")) return Activity
  if (lower.includes("chấn thương") || lower.includes("xương") || lower.includes("khớp") || lower.includes("chỉnh hình")) return Activity
  if (lower.includes("sản") || lower.includes("phụ")) return Heart
  if (lower.includes("tiêu hóa") || lower.includes("dạ dày") || lower.includes("gan") || lower.includes("mật")) return Activity
  if (lower.includes("ngoại")) return Activity
  return Stethoscope
}
