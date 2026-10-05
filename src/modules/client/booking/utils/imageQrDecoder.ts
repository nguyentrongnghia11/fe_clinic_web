'use client'

import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } from '@zxing/library'

// 1. Thử giải mã bằng Web API gốc BarcodeDetector (Chrome/Edge/Android hỗ trợ cực tốt)
async function decodeWithNativeBarcodeDetector(img: HTMLImageElement): Promise<string | null> {
  const hasBarcodeDetector = typeof window !== 'undefined' && 'BarcodeDetector' in window
  console.log(`[QR Decoder] 👉 Kiểm tra BarcodeDetector trong trình duyệt:`, hasBarcodeDetector ? '✅ CÓ HỖ TRỢ' : '❌ KHÔNG HỖ TRỢ (undefined)')

  if (hasBarcodeDetector) {
    try {
      const BarcodeDetectorClass = (window as unknown as { BarcodeDetector: any }).BarcodeDetector
      const formats: string[] = await BarcodeDetectorClass.getSupportedFormats()
      console.log('[QR Decoder] Các định dạng BarcodeDetector hỗ trợ:', formats)
      if (formats.includes('qr_code')) {
        const barcodeDetector = new BarcodeDetectorClass({
          formats: ['qr_code'],
        })
        const barcodes = await barcodeDetector.detect(img)
        if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
          console.log('%c[QR Decoder] 🎉 THÀNH CÔNG: Đã quét bằng [Native BarcodeDetector]!', 'color: #10b981; font-weight: bold; font-size: 13px;')
          return barcodes[0].rawValue.trim()
        }
      }
    } catch (err) {
      console.warn('[QR Decoder] BarcodeDetector gặp lỗi:', err)
    }
  }
  return null
}

// 2. Chuyển File sang Image
function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      setTimeout(() => URL.revokeObjectURL(url), 100)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })
}

function getZxingReader(): BrowserMultiFormatReader {
  const hints = new Map()
  hints.set(DecodeHintType.TRY_HARDER, true)
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE])
  return new BrowserMultiFormatReader(hints)
}

// 3. Hàm Export chính
export async function decodeQrFromImageFile(file: File): Promise<string> {
  console.group(`[QR Decoder] Bắt đầu giải mã file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`)
  const startTime = performance.now()

  const img = await loadImageFromFile(file)
  console.log(`[QR Decoder] Kích thước ảnh: ${img.naturalWidth} x ${img.naturalHeight}px`)

  // Cách 1: Quét bằng Native BarcodeDetector trước (chính xác & nhẹ nhất)
  console.log('[QR Decoder] 1️⃣ Bước 1: Thử quét bằng Native BarcodeDetector...')
  const nativeResult = await decodeWithNativeBarcodeDetector(img)
  if (nativeResult) {
    console.log(`[QR Decoder] ⏱️ Thời gian giải mã: ${(performance.now() - startTime).toFixed(1)}ms`)
    console.groupEnd()
    return nativeResult
  }

  // Cách 2: Dùng ZXing MultiFormatReader (chuyên trị ảnh mờ, chói sáng, góc nghiêng)
  console.log('[QR Decoder] 2️⃣ Bước 2: BarcodeDetector không có/không đọc được -> Thử quét bằng [ZXing Reader]...')
  try {
    const codeReader = getZxingReader()
    const result = await codeReader.decodeFromImageElement(img)
    if (result && result.getText()) {
      console.log('%c[QR Decoder] 🎉 THÀNH CÔNG: Đã quét bằng [ZXing MultiFormatReader]!', 'color: #3b82f6; font-weight: bold; font-size: 13px;')
      console.log(`[QR Decoder] ⏱️ Thời gian giải mã: ${(performance.now() - startTime).toFixed(1)}ms`)
      console.groupEnd()
      return result.getText().trim()
    }
  } catch {
    console.log('[QR Decoder] ZXing đọc ảnh trực tiếp chưa nhận diện được.')
  }

  // Cách 3: Fallback tăng tương phản qua Canvas (xử lý nền bảo an CCCD)
  console.log('[QR Decoder] 3️⃣ Bước 3: Thử xử lý tương phản Grayscale/Binarization qua Canvas + ZXing...')
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    canvas.width = img.naturalWidth || img.width
    canvas.height = img.naturalHeight || img.height

    // Vẽ ảnh gốc giữ nguyên độ phân giải (không nén nhỏ làm vỡ hạt QR)
    ctx.drawImage(img, 0, 0)

    // Tăng tương phản ảnh
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const d = imgData.data
    for (let i = 0; i < d.length; i += 4) {
      // Chuyển sang Grayscale và threshold nhị phân
      const avg = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
      const val = avg > 125 ? 255 : 0 // Tách biệt đen/trắng
      d[i] = val
      d[i + 1] = val
      d[i + 2] = val
    }
    ctx.putImageData(imgData, 0, 0)

    const codeReader = getZxingReader()
    const canvasDataUrl = canvas.toDataURL('image/png')
    const canvasResult = await codeReader.decodeFromImageUrl(canvasDataUrl)
    if (canvasResult && canvasResult.getText()) {
      console.log('%c[QR Decoder] 🎉 THÀNH CÔNG: Đã quét bằng [Canvas Binarization + ZXing]!', 'color: #8b5cf6; font-weight: bold; font-size: 13px;')
      console.log(`[QR Decoder] ⏱️ Thời gian giải mã: ${(performance.now() - startTime).toFixed(1)}ms`)
      console.groupEnd()
      return canvasResult.getText().trim()
    }
  } catch {
    // Không nhận diện được
  }

  console.warn('[QR Decoder] ❌ Thất bại: Đã thử tất cả các cách nhưng không tìm thấy mã QR.')
  console.groupEnd()
  throw new Error('QR_NOT_FOUND')
}

export const decodeCccdQrFrontend = decodeQrFromImageFile
