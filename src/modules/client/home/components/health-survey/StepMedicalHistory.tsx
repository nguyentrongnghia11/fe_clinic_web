"use client";

const MEDICAL_SUGGESTIONS = [
  "Không có",
  "Tăng huyết áp",
  "Đái tháo đường",
  "Rối loạn mỡ máu",
  "Tim mạch",
  "Đau dạ dày / Trào ngược",
  "Viêm gan B / Gan nhiễm mỡ",
  "Hen suyễn",
  "Bệnh tuyến giáp",
  "Bệnh thận mạn",
  "Gout / Xương khớp",
];

const ALLERGY_SUGGESTIONS = [
  "Không có",
  "Kháng sinh (Penicillin)",
  "Thuốc giảm đau / NSAID",
  "Hải sản",
  "Sữa / Đậu phộng",
  "Phấn hoa",
  "Lông thú cưng",
  "Thời tiết / Bụi mịn",
];

const FAMILY_SUGGESTIONS = [
  "Không có",
  "Đái tháo đường",
  "Tăng huyết áp",
  "Bệnh tim mạch",
  "Ung thư",
  "Đột quỵ",
  "Rối loạn mỡ máu",
  "Bệnh tuyến giáp",
  "Hen suyễn",
];

const isEmptyNoneValue = (val: string) => {
  const lower = val.trim().toLowerCase();
  return (
    !lower ||
    lower === "không có" ||
    lower.startsWith("không có tiền sử") ||
    lower.startsWith("không ghi nhận") ||
    lower.startsWith("chưa ghi nhận")
  );
};

const isItemSelected = (current: string, item: string): boolean => {
  const parts = current
    .split(",")
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (item === "Không có") return parts.length === 1 && isEmptyNoneValue(parts[0]);
  return parts.some((p) => p === item.toLowerCase() || p.includes(item.toLowerCase()));
};

const toggleSuggestion = (current: string, setter: (val: string) => void, item: string) => {
  if (item === "Không có") {
    setter(isItemSelected(current, "Không có") ? "" : "Không có");
    return;
  }
  const parts = current
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !isEmptyNoneValue(p));

  const idx = parts.findIndex((p) => p.toLowerCase() === item.toLowerCase());
  if (idx >= 0) parts.splice(idx, 1);
  else parts.push(item);
  setter(parts.join(", "));
};

function SuggestionChips({
  items,
  currentValue,
  onToggle,
}: {
  items: string[];
  currentValue: string;
  onToggle: (item: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const selected = isItemSelected(currentValue, item);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs transition ${
              selected
                ? "border-slate-900 bg-slate-900 font-semibold text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {item === "Không có" || selected ? item : `+ ${item}`}
          </button>
        );
      })}
    </div>
  );
}

export interface StepMedicalHistoryProps {
  medicalHistory: string;
  onChangeMedicalHistory: (val: string) => void;
  allergies: string;
  onChangeAllergies: (val: string) => void;
  familyHistory: string;
  onChangeFamilyHistory: (val: string) => void;
}

export default function StepMedicalHistory({
  medicalHistory,
  onChangeMedicalHistory,
  allergies,
  onChangeAllergies,
  familyHistory,
  onChangeFamilyHistory,
}: StepMedicalHistoryProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-900">
          Tiền sử bệnh nền / Mạn tính
        </label>
        <textarea
          rows={1}
          value={medicalHistory}
          onChange={(e) => onChangeMedicalHistory(e.target.value)}
          placeholder="VD: Tăng huyết áp, Đái tháo đường, hoặc chọn nhanh bên dưới..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
        />
        <SuggestionChips
          items={MEDICAL_SUGGESTIONS}
          currentValue={medicalHistory}
          onToggle={(item) => toggleSuggestion(medicalHistory, onChangeMedicalHistory, item)}
        />
      </div>

      <div className="space-y-2 border-t border-slate-100 pt-4">
        <label className="block text-sm font-bold text-slate-900">
          Dị ứng thuốc / Thực phẩm
        </label>
        <textarea
          rows={1}
          value={allergies}
          onChange={(e) => onChangeAllergies(e.target.value)}
          placeholder="VD: Penicillin, Hải sản..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
        />
        <SuggestionChips
          items={ALLERGY_SUGGESTIONS}
          currentValue={allergies}
          onToggle={(item) => toggleSuggestion(allergies, onChangeAllergies, item)}
        />
      </div>

      <div className="space-y-2 border-t border-slate-100 pt-4">
        <label className="block text-sm font-bold text-slate-900">
          Tiền sử bệnh gia đình
        </label>
        <textarea
          rows={1}
          value={familyHistory}
          onChange={(e) => onChangeFamilyHistory(e.target.value)}
          placeholder="VD: Bố/mẹ có tiền sử tăng huyết áp, đái tháo đường..."
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-400"
        />
        <SuggestionChips
          items={FAMILY_SUGGESTIONS}
          currentValue={familyHistory}
          onToggle={(item) => toggleSuggestion(familyHistory, onChangeFamilyHistory, item)}
        />
      </div>
    </div>
  );
}
