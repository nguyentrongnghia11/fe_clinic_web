/**
 * Bảng tọa độ chuẩn và công thức tính khoảng cách địa lý (Haversine Formula)
 * Cho phép xác định khoảng cách thực tế (km) giữa địa chỉ bệnh nhân và các cơ sở y tế
 */

export interface GeoCoordinate {
  lat: number
  lng: number
  name: string
  aliases?: string[]
}

// Tọa độ dự phòng nếu Database chưa cập nhật (Fallback)
export const FALLBACK_BRANCH_COORDINATES: Record<string, { lat: number; lng: number; code: string; defaultName: string }> = {
  "VC-CENTRAL": {
    lat: 10.7769,
    lng: 106.7009,
    code: "VC-CENTRAL",
    defaultName: "VitaCare Trung tâm",
  },
  "VC-EAST": {
    lat: 10.8494,
    lng: 106.7717,
    code: "VC-EAST",
    defaultName: "VitaCare Cơ sở Đông",
  },
}
export const BRANCH_COORDINATES = FALLBACK_BRANCH_COORDINATES

// Bảng tọa độ tâm (Centroid Coordinates) của các Quận / Huyện TP.HCM và lân cận
export const DISTRICT_CENTROIDS: GeoCoordinate[] = [
  // TP. Hồ Chí Minh
  { lat: 10.7756, lng: 106.7004, name: "Quận 1", aliases: ["quan 1", "q1", "q.1", "district 1"] },
  { lat: 10.7844, lng: 106.6843, name: "Quận 3", aliases: ["quan 3", "q3", "q.3", "district 3"] },
  { lat: 10.7578, lng: 106.7013, name: "Quận 4", aliases: ["quan 4", "q4", "q.4", "district 4"] },
  { lat: 10.754, lng: 106.6634, name: "Quận 5", aliases: ["quan 5", "q5", "q.5", "district 5"] },
  { lat: 10.7481, lng: 106.6352, name: "Quận 6", aliases: ["quan 6", "q6", "q.6", "district 6"] },
  { lat: 10.734, lng: 106.7218, name: "Quận 7", aliases: ["quan 7", "q7", "q.7", "district 7", "phú mỹ hưng"] },
  { lat: 10.7241, lng: 106.6286, name: "Quận 8", aliases: ["quan 8", "q8", "q.8", "district 8"] },
  { lat: 10.7716, lng: 106.6673, name: "Quận 10", aliases: ["quan 10", "q10", "q.10", "district 10"] },
  { lat: 10.7629, lng: 106.6503, name: "Quận 11", aliases: ["quan 11", "q11", "q.11", "district 11"] },
  { lat: 10.8672, lng: 106.6413, name: "Quận 12", aliases: ["quan 12", "q12", "q.12", "district 12", "an phú đông"] },
  { lat: 10.8106, lng: 106.7091, name: "Bình Thạnh", aliases: ["binh thanh", "q. bình thạnh", "quận bình thạnh"] },
  { lat: 10.7992, lng: 106.6803, name: "Phú Nhuận", aliases: ["phu nhuan", "q. phú nhuận", "quận phú nhuận"] },
  { lat: 10.8387, lng: 106.6653, name: "Gò Vấp", aliases: ["go vap", "q. gò vấp", "quận gò vấp"] },
  { lat: 10.8015, lng: 106.6526, name: "Tân Bình", aliases: ["tan binh", "q. tân bình", "quận tân bình"] },
  { lat: 10.7901, lng: 106.6282, name: "Tân Phú", aliases: ["tan phu", "q. tân phú", "quận tân phú"] },
  { lat: 10.7653, lng: 106.6039, name: "Bình Tân", aliases: ["binh tan", "q. bình tân", "quận bình tân"] },
  { lat: 10.8494, lng: 106.7717, name: "TP. Thủ Đức", aliases: ["thu duc", "thủ đức", "thành phố thủ đức", "tp thủ đức", "tp. thủ đức"] },
  { lat: 10.7872, lng: 106.7499, name: "Quận 2", aliases: ["quan 2", "q2", "q.2", "thảo điền", "an phú"] },
  { lat: 10.8428, lng: 106.8287, name: "Quận 9", aliases: ["quan 9", "q9", "q.9", "hiệp phú", "tăng nhơn phú", "long thạnh mỹ"] },
  { lat: 10.6953, lng: 106.7297, name: "Nhà Bè", aliases: ["nha be", "huyện nhà bè"] },
  { lat: 10.6874, lng: 106.5939, name: "Bình Chánh", aliases: ["binh chanh", "huyện bình chánh"] },
  { lat: 10.8841, lng: 106.5908, name: "Hóc Môn", aliases: ["hoc mon", "huyện hóc môn"] },
  { lat: 11.0067, lng: 106.495, name: "Củ Chi", aliases: ["cu chi", "huyện củ chi"] },
  { lat: 10.4114, lng: 106.9546, name: "Cần Giờ", aliases: ["can gio", "huyện cần giờ"] },

  // Bình Dương lân cận
  { lat: 10.9068, lng: 106.7722, name: "Dĩ An", aliases: ["di an", "tp dĩ an", "tp. dĩ an", "bình dương"] },
  { lat: 10.9234, lng: 106.7018, name: "Thuận An", aliases: ["thuan an", "tp thuận an", "tp. thuận an"] },
  { lat: 10.9804, lng: 106.6519, name: "Thủ Dầu Một", aliases: ["thu dau mot", "tp thủ dầu một"] },

  // Đồng Nai lân cận
  { lat: 10.945, lng: 106.825, name: "Biên Hòa", aliases: ["bien hoa", "tp biên hòa", "đồng nai"] },

  // Long An lân cận
  { lat: 10.5369, lng: 106.4137, name: "Tân An", aliases: ["tan an", "long an"] },
]

/**
 * Tính khoảng cách đường tròn lớn theo công thức Haversine (km)
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Bán kính Trái Đất theo km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c
  return Math.round(distance * 10) / 10 // Làm tròn 1 chữ số thập phân
}

/**
/**
 * Lấy tọa độ địa lý của một cơ sở y tế.
 * ƯU TIÊN SỐ 1: Đọc trực tiếp từ Database (branch.latitude, branch.longitude)
 * FALLBACK DỰ PHÒNG: Nếu DB chưa có giá trị, dùng tọa độ dự phòng
 */
export function getBranchCoordinate(branch: {
  id: string
  code?: string
  address?: string
  name?: string
  latitude?: number | null
  longitude?: number | null
}): {
  lat: number
  lng: number
} {
  // 1. Ưu tiên số 1: Đọc tọa độ thực tế trực tiếp từ Database
  if (
    typeof branch.latitude === "number" &&
    typeof branch.longitude === "number" &&
    !Number.isNaN(branch.latitude) &&
    !Number.isNaN(branch.longitude)
  ) {
    return { lat: branch.latitude, lng: branch.longitude }
  }

  // 2. Dự phòng theo mã code cơ sở nếu DB chưa có
  if (branch.code && FALLBACK_BRANCH_COORDINATES[branch.code]) {
    return {
      lat: FALLBACK_BRANCH_COORDINATES[branch.code].lat,
      lng: FALLBACK_BRANCH_COORDINATES[branch.code].lng,
    }
  }

  const combined = `${branch.name || ""} ${branch.address || ""}`.toLowerCase()
  if (combined.includes("đông") || combined.includes("east") || combined.includes("thủ đức") || combined.includes("thu duc")) {
    return { lat: FALLBACK_BRANCH_COORDINATES["VC-EAST"].lat, lng: FALLBACK_BRANCH_COORDINATES["VC-EAST"].lng }
  }
  return { lat: FALLBACK_BRANCH_COORDINATES["VC-CENTRAL"].lat, lng: FALLBACK_BRANCH_COORDINATES["VC-CENTRAL"].lng }
}

/**
 * Nhận diện tọa độ quận/huyện của bệnh nhân dựa vào hồ sơ hoặc chuỗi địa chỉ
 */
export function findPatientCoordinate(profile: any): { coord: GeoCoordinate | null; districtName: string } {
  if (!profile) return { coord: null, districtName: "" }

  const districtField = (profile.districtName || "").toLowerCase().trim()
  const fullAddress = [
    profile.districtName,
    profile.wardName,
    profile.streetAddress,
    profile.address,
    profile.provinceName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  // 1. So khớp chính xác với districtName nếu có
  if (districtField) {
    for (const d of DISTRICT_CENTROIDS) {
      if (
        districtField === d.name.toLowerCase() ||
        (d.aliases && d.aliases.some((alias) => districtField.includes(alias)))
      ) {
        return { coord: d, districtName: d.name }
      }
    }
  }

  // 2. Tìm trong chuỗi địa chỉ đầy đủ
  for (const d of DISTRICT_CENTROIDS) {
    if (fullAddress.includes(d.name.toLowerCase())) {
      return { coord: d, districtName: d.name }
    }
    if (d.aliases) {
      for (const alias of d.aliases) {
        // Tránh match nhầm các từ ngắn như "q1" khi nó là một phần của từ khác
        const regex = new RegExp(`\\b${alias}\\b`, "i")
        if (regex.test(fullAddress) || fullAddress.includes(alias)) {
          return { coord: d, districtName: d.name }
        }
      }
    }
  }

  return { coord: null, districtName: profile.districtName || "" }
}

export interface BranchDistanceResult {
  branchId: string
  branchName: string
  distanceKm: number | null
  formattedDistance: string
  isNearest: boolean
}

/**
 * Tính toán khoảng cách thực tế từ bệnh nhân đến tất cả các chi nhánh
 */
export function calculateBranchDistances(
  profile: any,
  branches: Array<{ id: string; code?: string; name: string; address?: string }>,
  customUserCoord?: { lat: number; lng: number } | null
): {
  nearestBranchId: string
  distancesMap: Record<string, BranchDistanceResult>
  patientDistrict: string
} {
  const result: Record<string, BranchDistanceResult> = {}
  let nearestId = ""
  let minDistance = Number.POSITIVE_INFINITY

  const userCoord = customUserCoord || findPatientCoordinate(profile).coord
  const patientDistrict = customUserCoord ? "Vị trí hiện tại" : findPatientCoordinate(profile).districtName

  for (const branch of branches) {
    const branchCoord = getBranchCoordinate(branch)
    let distanceKm: number | null = null

    if (userCoord) {
      distanceKm = calculateHaversineDistance(
        userCoord.lat,
        userCoord.lng,
        branchCoord.lat,
        branchCoord.lng
      )

      if (distanceKm < minDistance) {
        minDistance = distanceKm
        nearestId = branch.id
      }
    }

    result[branch.id] = {
      branchId: branch.id,
      branchName: branch.name,
      distanceKm,
      formattedDistance: distanceKm !== null ? `${distanceKm} km` : "",
      isNearest: false,
    }
  }

  if (nearestId && result[nearestId]) {
    result[nearestId].isNearest = true
  }

  return {
    nearestBranchId: nearestId,
    distancesMap: result,
    patientDistrict,
  }
}
