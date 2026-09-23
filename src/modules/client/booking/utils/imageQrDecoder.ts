'use client'

import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } from '@zxing/library'

// 1. Thử giải mã bằng Web API gốc BarcodeDetector (Chrome/Edge/Android hỗ trợ cực tốt)
async function decodeWithNativeBarcodeDetector(img: HTMLImageElement): Promise<string | null> {
  if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
    try {
      const BarcodeDetectorClass = (window as unknown as { BarcodeDetector: any }).BarcodeDetector
      const formats: string[] = await BarcodeDetectorClass.getSupportedFormats()
      if (formats.includes('qr_code')) {
        const barcodeDetector = new BarcodeDetectorClass({
          formats: ['qr_code'],
        })
        const barcodes = await barcodeDetector.detect(img)
        if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
          return barcodes[0].rawValue.trim()
        }
      }
    } catch {
      // Bỏ qua nếu thiết bị không hỗ trợ định dạng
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
  const img = await loadImageFromFile(file)

  // Cách 1: Quét bằng Native BarcodeDetector trước (chính xác & nhẹ nhất)
  const nativeResult = await decodeWithNativeBarcodeDetector(img)
  if (nativeResult) {
    return nativeResult
  }

  // Cách 2: Dùng ZXing MultiFormatReader (chuyên trị ảnh mờ, chói sáng, góc nghiêng)
  try {
    const codeReader = getZxingReader()
    const result = await codeReader.decodeFromImageElement(img)
    if (result && result.getText()) {
      return result.getText().trim()
    }
  } catch {
    // Thử quét lại với canvas có tăng cường độ tương phản nếu ZXing đọc trực tiếp thất bại
  }

  // Cách 3: Fallback tăng tương phản qua Canvas (xử lý nền bảo an CCCD)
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
      return canvasResult.getText().trim()
    }
  } catch {
    // Không nhận diện được
  }

  throw new Error('QR_NOT_FOUND')
}

export const decodeCccdQrFrontend = decodeQrFromImageFile
