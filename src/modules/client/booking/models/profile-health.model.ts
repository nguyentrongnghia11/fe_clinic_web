export interface ProfileHealthInfo {
  familyHistory?: string | null;
  smokingStatus?: string | null;
  alcoholUse?: string | null;
  activityLevel?: string | null;
  pregnancyStatus?: string | null;
  isBreastfeeding?: boolean | null;
}

export const HEALTH_OPTIONS = {
  smokingStatus: { NEVER: 'Không hút thuốc', FORMER: 'Đã ngừng hút', OCCASIONAL: 'Thỉnh thoảng', DAILY: 'Hằng ngày' },
  alcoholUse: { NEVER: 'Không sử dụng', OCCASIONAL: 'Thỉnh thoảng', FREQUENT: 'Thường xuyên' },
  activityLevel: { LOW: 'Ít vận động', MODERATE: 'Vận động trung bình', HIGH: 'Vận động thường xuyên' },
  pregnancyStatus: { NOT_PREGNANT: 'Không mang thai', PREGNANT: 'Đang mang thai', PLANNING: 'Dự định mang thai' },
} as const;

export function profileHealthPayload(value: ProfileHealthInfo): ProfileHealthInfo {
  return {
    familyHistory: value.familyHistory?.trim() || null,
    smokingStatus: value.smokingStatus || null,
    alcoholUse: value.alcoholUse || null,
    activityLevel: value.activityLevel || null,
    pregnancyStatus: value.pregnancyStatus || null,
    isBreastfeeding: value.isBreastfeeding ?? null,
  };
}
