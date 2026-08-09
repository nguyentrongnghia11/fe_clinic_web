"use client"

import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'
import { BarcodeFormat, DecodeHintType } from '@zxing/library'
import { useEffect, useRef, useState } from 'react'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'

type Props = { onScanned: (data: ScannedDocument) => void }

export default function DocumentCodeScanner({ onScanned }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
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

  return <div className="sm:col-span-2">
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={scanning ? stop : startCamera} className="rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-sm font-bold text-emerald-700">{scanning ? 'Dừng camera' : 'Quét CCCD / BHYT'}</button>
      <label className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-600">Chọn ảnh mã<input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(event) => scanImage(event.target.files?.[0])} /></label>
    </div>
    {open && <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900"><video ref={videoRef} className={`aspect-video w-full object-cover ${scanning ? '' : 'hidden'}`} muted playsInline />{message && <p className="bg-white px-4 py-3 text-sm font-medium text-slate-700">{message}</p>}</div>}
    <p className="mt-2 text-xs text-slate-500">Dữ liệu được đọc ngay trên trình duyệt; hãy kiểm tra trước khi lưu.</p>
  </div>
}
