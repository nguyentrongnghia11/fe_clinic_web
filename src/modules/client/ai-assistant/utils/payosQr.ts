import { BarcodeFormat, QRCodeWriter } from '@zxing/library'

/** Render PayOS's payload verbatim, including its transfer reference and checksum. */
export function createPayosQrImage(payload: string): string {
  if (!payload) return ''
  const matrix = new QRCodeWriter().encode(payload, BarcodeFormat.QR_CODE, 0, 0, new Map())
  const scale = 4
  const canvas = document.createElement('canvas')
  canvas.width = matrix.getWidth() * scale
  canvas.height = matrix.getHeight() * scale
  const context = canvas.getContext('2d')
  if (!context) return ''
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#000'
  for (let y = 0; y < matrix.getHeight(); y += 1) {
    for (let x = 0; x < matrix.getWidth(); x += 1) {
      if (matrix.get(x, y)) context.fillRect(x * scale, y * scale, scale, scale)
    }
  }
  return canvas.toDataURL('image/png')
}
