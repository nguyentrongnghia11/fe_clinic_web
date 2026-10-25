"use client"

import React, { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { Upload, Loader2 } from 'lucide-react'
import { parseDocumentCode, type ScannedDocument } from '../../utils/documentQrParser'
import { decodeQrFromImageFile } from '../../utils/imageQrDecoder'

type Props = {
  onScanned: (data: ScannedDocument) => void
  className?: string
}

function playScanChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(880, now)
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.12)
    gain.gain.setValueAtTime(0.18, now)
    gain.gain.linearRampToValueAtTime(0.01, now + 0.12)
    osc.start(now)
    osc.stop(now + 0.12)
  } catch {
    /* ignore audio failure */
  }
}

function triggerHaptic() {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([60, 40, 60])
    }
  } catch {
    /* ignore vibration failure */
  }
}

/**
 * Luồng tải và quét mã QR từ ảnh thẻ CCCD / BHYT (hoàn toàn tách biệt khỏi luồng camera)
 * Không mở popup camera, không yêu cầu quyền camera, hoạt động hoàn hảo trên cả máy tính và điện thoại.
 */
export function DocumentImageUploader({ onScanned, className = '' }: Props) {
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const toastId = toast.loading('Đang nhận diện mã QR từ ảnh thẻ...')

    try {
      const decodedText = await decodeQrFromImageFile(file)
      const parsed = parseDocumentCode(decodedText)

      if (parsed.type === 'UNKNOWN') {
        const preview = decodedText.length > 25 ? `${decodedText.slice(0, 22)}...` : decodedText
        toast.error(`Đã nhận diện mã: "${preview}" nhưng chưa khớp định dạng CCCD/BHYT.`, {
          id: toastId,
        })
        return
      }

      // Nhận diện thành công CCCD / BHYT
      playScanChime()
      triggerHaptic()

      const displayName =
        parsed.fullName ||
        (parsed.nationalId ? `CCCD: ${parsed.nationalId}` : `BHYT: ${parsed.healthInsuranceNumber}`)

      toast.success(`Đã nhận diện thành công: ${displayName}`, { id: toastId })
      onScanned(parsed)
    } catch {
      toast.error(
        'Không tìm thấy mã QR trên ảnh. Vui lòng chụp rõ nét mã QR ở góc trên bên phải thẻ CCCD.',
        { id: toastId }
      )
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
        className={`inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        title="Chọn ảnh chụp thẻ CCCD từ máy tính hoặc điện thoại"
      >
        {isUploading ? (
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600 shrink-0" />
        ) : (
          <Upload className="w-4 h-4 text-slate-500 shrink-0" />
        )}
        <span>{isUploading ? 'Đang đọc ảnh…' : 'Tải ảnh thẻ CCCD'}</span>
      </button>
    </>
  )
}

export default DocumentImageUploader
