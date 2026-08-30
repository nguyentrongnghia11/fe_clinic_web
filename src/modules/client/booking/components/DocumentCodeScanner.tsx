"use client"

import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'
import { useEffect, useRef, useState } from 'react'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'
import { Button } from '@/modules/client/common/components/ui/Button'

type Props = { onScanned: (data: ScannedDocument) => void }

export default function DocumentCodeScanner({ onScanned }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const controlsRef = useRef<IScannerControls | null>(null)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [scanning, setScanning] = useState(false)

  const stop = () => {
    controlsRef.current?.stop()
    controlsRef.current = null
    setScanning(false)
  }

  useEffect(() => () => stop(), [])

  const reader = () => {
    const hints = new Map()
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE, BarcodeFormat.CODE_128])
    hints.set(DecodeHintType.TRY_HARDER, true)
    return new BrowserMultiFormatReader(hints)
  }

  const accept = (raw: string) => {
    const parsed = parseDocumentCode(raw)
    if (parsed.type === 'UNKNOWN') {
      setMessage('Mã đã quét không phải CCCD/BHYT được hỗ trợ.')
      return
    }
    onScanned(parsed)
    setMessage(`Đã đọc ${parsed.type}. Vui lòng kiểm tra lại thông tin.`)
    stop()
  }

  const startCamera = async () => {
    setOpen(true)
    setMessage('')
    setScanning(true)
    try {
      const controls = await reader().decodeFromVideoDevice(undefined, videoRef.current!, (result) => {
        if (result) accept(result.getText())
      })
      controlsRef.current = controls
    } catch {
      setScanning(false)
      setMessage('Không mở được camera. Hãy cấp quyền camera hoặc chọn ảnh mã.')
    }
  }

  const scanImage = async (file?: File) => {
    if (!file) return
    setOpen(true)
    setMessage('Đang đọc ảnh...')
    const url = URL.createObjectURL(file)
    try { accept((await reader().decodeFromImageUrl(url)).getText()) }
    catch { setMessage('Không tìm thấy QR/barcode rõ nét trong ảnh.') }
    finally { URL.revokeObjectURL(url) }
  }

  return (
    <div className="sm:col-span-2 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/60 via-teal-50/30 to-white p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Điền tự động qua CCCD / Thẻ BHYT</p>
            <p className="text-[11px] text-slate-500">Quét mã QR để tự động trích xuất thông tin hành chính chính xác</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            size="sm"
            variant={scanning ? "danger" : "primary"}
            onClick={scanning ? stop : startCamera}
          >
            {scanning ? "Dừng camera" : "Quét mã trực tiếp"}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            Tải ảnh mã
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => scanImage(event.target.files?.[0])}
          />
        </div>
      </div>
      {open && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 max-w-md shadow-lg mx-auto">
          <video ref={videoRef} className={`aspect-video w-full object-cover ${scanning ? "" : "hidden"}`} muted playsInline />
          {message && <p className="bg-white px-4 py-2.5 text-xs font-medium text-slate-700 border-t border-slate-100">{message}</p>}
        </div>
      )}
    </div>
  )
}
