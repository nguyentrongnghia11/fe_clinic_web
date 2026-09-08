export type ScannedDocument = {
  type: 'CCCD' | 'BHYT' | 'UNKNOWN'
  fullName?: string
  nationalId?: string
  healthInsuranceNumber?: string
  dateOfBirth?: string
  gender?: 'MALE' | 'FEMALE' | 'OTHER'
  address?: string
}

const dateFromDigits = (value = '') => {
  const digits = value.replace(/\D/g, '')
  if (digits.length !== 8) return undefined

  // Ưu tiên chuẩn ddMMyyyy phổ biến trên CCCD & BHYT Việt Nam
  const d = Number(digits.slice(0, 2))
  const m = Number(digits.slice(2, 4))
  const y = Number(digits.slice(4, 8))
  if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2099) {
    const mm = String(m).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    return `${y}-${mm}-${dd}`
  }

  // Dự phòng trường hợp yyyyMMdd
  const y2 = Number(digits.slice(0, 4))
  const m2 = Number(digits.slice(4, 6))
  const d2 = Number(digits.slice(6, 8))
  if (d2 >= 1 && d2 <= 31 && m2 >= 1 && m2 <= 12 && y2 >= 1900 && y2 <= 2099) {
    const mm = String(m2).padStart(2, '0')
    const dd = String(d2).padStart(2, '0')
    return `${y2}-${mm}-${dd}`
  }

  return undefined
}

const genderOf = (value = '') => {
  const normalized = value.trim().toLocaleLowerCase('vi-VN')
  if (normalized === 'nam' || normalized === 'male' || normalized === 'm' || normalized === '1') return 'MALE' as const
  if (normalized === 'nữ' || normalized === 'nu' || normalized === 'female' || normalized === 'f' || normalized === '2' || normalized === '0') return 'FEMALE' as const
  return undefined
}

const cp1252Map = new Map<number, number>([
  [0x20AC, 0x80], [0x201A, 0x82], [0x0192, 0x83], [0x201E, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02C6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8A], [0x2039, 0x8B], [0x0152, 0x8C],
  [0x017D, 0x8E], [0x2018, 0x91], [0x2019, 0x92], [0x201C, 0x93],
  [0x201D, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02DC, 0x98], [0x2122, 0x99], [0x0161, 0x9A], [0x203A, 0x9B],
  [0x0153, 0x9C], [0x017E, 0x9E], [0x0178, 0x9F],
])

/**
 * Tự động sửa lỗi hiển thị tiếng Việt (Mojibake) khi mã QR CCCD bị thư viện quét đọc nhầm thành ISO-8859-1 hoặc CP-1252
 * Ví dụ: "Nguyá»…n VÄƒn A" -> "Nguyễn Văn A"
 */
export function fixVietnameseMojibake(text = ''): string {
  if (!text) return text
  // Chỉ kích hoạt nếu có dấu hiệu chuỗi Latin1/CP1252 của UTF-8
  if (!/[ÃÂÄáàảãạâấầẩẫậăắằẳẵặéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]/i.test(text)) {
    return text
  }
  try {
    const bytes: number[] = []
    for (let i = 0; i < text.length; i += 1) {
      const code = text.charCodeAt(i)
      if (code <= 0xff) {
        bytes.push(code)
      } else if (cp1252Map.has(code)) {
        bytes.push(cp1252Map.get(code)!)
      } else {
        return text // Có ký tự Unicode chuẩn nằm ngoài dải mojibake
      }
    }
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes))
    return decoded
  } catch {
    return text
  }
}

const cleanName = (value = '') => fixVietnameseMojibake(value).trim().replace(/\s+/g, ' ')

export function parseDocumentCode(rawValue: string): ScannedDocument {
  if (!rawValue) return { type: 'UNKNOWN' }
  const raw = fixVietnameseMojibake(rawValue).trim()
  const parts = raw.split('|').map((value) => fixVietnameseMojibake(value).trim())

  // CCCD gắn chip phổ biến: CCCD | CMND cũ | họ tên | ddMMyyyy | giới tính | địa chỉ | ngày cấp.
  if (/^\d{12}$/.test(parts[0] ?? '') && parts.length >= 5) {
    return {
      type: 'CCCD',
      nationalId: parts[0],
      fullName: parts[2] ? cleanName(parts[2]) : undefined,
      dateOfBirth: parts[3] ? dateFromDigits(parts[3]) : undefined,
      gender: parts[4] ? genderOf(parts[4]) : undefined,
      address: parts[5] || undefined,
    }
  }

  // Quét trực tiếp mã vạch 12 chữ số ở mặt sau thẻ CCCD
  if (/^\d{12}$/.test(raw)) {
    return {
      type: 'CCCD',
      nationalId: raw,
    }
  }

  // Thẻ BHYT cũ thường có 15 ký tự; mã số BHXH là 10 chữ số.
  const compact = raw.toUpperCase().replace(/[\s.-]/g, '')
  const insurance = compact.match(/[A-Z]{2}\d{13}/)?.[0]
    ?? compact.match(/(?<!\d)\d{10}(?!\d)/)?.[0]
  if (insurance) return { type: 'BHYT', healthInsuranceNumber: insurance }

  // Một số QR BHYT/VssID trả về nhiều trường; chỉ lấy các trường nhận diện chắc chắn.
  const insuranceInParts = parts.find((value) => /^[A-Z]{2}\d{13}$/i.test(value) || /^\d{10}$/.test(value))
  if (insuranceInParts) {
    const dob = parts.find((value) => Boolean(dateFromDigits(value)))
    const name = parts.find((value) => /^[\p{L}\s]{3,}$/u.test(value) && !genderOf(value))
    return {
      type: 'BHYT',
      healthInsuranceNumber: insuranceInParts.toUpperCase(),
      fullName: name ? cleanName(name) : undefined,
      dateOfBirth: dob ? dateFromDigits(dob) : undefined,
    }
  }

  return { type: 'UNKNOWN' }
}
