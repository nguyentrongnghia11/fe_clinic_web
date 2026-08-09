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
  const dayFirst = Number(digits.slice(0, 2)) <= 31
  const day = dayFirst ? digits.slice(0, 2) : digits.slice(6, 8)
  const month = dayFirst ? digits.slice(2, 4) : digits.slice(4, 6)
  const year = dayFirst ? digits.slice(4, 8) : digits.slice(0, 4)
  const iso = `${year}-${month}-${day}`
  return Number(month) <= 12 && !Number.isNaN(Date.parse(`${iso}T00:00:00`)) ? iso : undefined
}

const genderOf = (value = '') => {
  const normalized = value.trim().toLocaleLowerCase('vi-VN')
  if (normalized === 'nam' || normalized === 'male') return 'MALE' as const
  if (normalized === 'nữ' || normalized === 'nu' || normalized === 'female') return 'FEMALE' as const
  return undefined
}

const cleanName = (value = '') => value.trim().replace(/\s+/g, ' ')

export function parseDocumentCode(rawValue: string): ScannedDocument {
  const raw = rawValue.trim()
  const parts = raw.split('|').map((value) => value.trim())

  // CCCD gắn chip phổ biến: CCCD | CMND cũ | họ tên | ddMMyyyy | giới tính | địa chỉ | ngày cấp.
  if (/^\d{12}$/.test(parts[0] ?? '') && parts.length >= 6) {
    return {
      type: 'CCCD',
      nationalId: parts[0],
      fullName: cleanName(parts[2]),
      dateOfBirth: dateFromDigits(parts[3]),
      gender: genderOf(parts[4]),
      address: parts[5] || undefined,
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
