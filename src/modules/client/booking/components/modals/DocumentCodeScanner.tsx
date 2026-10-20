"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } from '@zxing/library'
import { parseDocumentCode, type ScannedDocument } from '../../utils/documentQrParser'
import { DocumentImageUploader } from './DocumentImageUploader'
import {
  QrCode,
  CameraOff,
  Zap,
  ZapOff,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Loader2,
} from 'lucide-react'

type Props = {
  onScanned: (data: ScannedDocument) => void
}

type CameraDevice = {
  deviceId: string
  label: string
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

function getZxingScanner(): BrowserMultiFormatReader {
  const hints = new Map()
  hints.set(DecodeHintType.TRY_HARDER, true)
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE])
  // Tần suất 120ms: vừa mượt 60fps cho video, vừa giải mã sâu từng khung hình
  return new BrowserMultiFormatReader(hints, 120)
}

/**
 * Luồng Quét mã QR trực tiếp qua Camera (Live Camera Scanner)
 * Đã nâng cấp sang ZXing MultiFormatReader (chế độ TRY_HARDER quét sâu)
 * Giúp nhận diện mã QR CCCD gắn chip tốt trên cả Laptop lẫn Điện thoại.
 */
export function DocumentCodeScanner({ onScanned }: Props) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(true)
  const [cameraErr, setCameraErr] = useState('')
  const [warningMsg, setWarningMsg] = useState('')
  const [successInfo, setSuccessInfo] = useState<string | null>(null)
  const [hasFlash, setHasFlash] = useState(false)
  const [flashOn, setFlashOn] = useState(false)
  const [cameras, setCameras] = useState<CameraDevice[]>([])
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null)
  const hasDecodedRef = useRef<boolean>(false)
  const lastScannedTimeRef = useRef<number>(0)
  const lastInvalidCodeRef = useRef<string>('')

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const stopCamera = useCallback(() => {
    if (codeReaderRef.current) {
      try {
        codeReaderRef.current.reset()
      } catch {
        /* ignore */
      }
      codeReaderRef.current = null
    }
    if (videoRef.current && videoRef.current.srcObject) {
      try {
        const stream = videoRef.current.srcObject as MediaStream
        stream.getTracks().forEach((track) => track.stop())
      } catch {
        /* ignore */
      }
      videoRef.current.srcObject = null
    }
    setFlashOn(false)
    setHasFlash(false)
  }, [])

  const handleDecodedText = useCallback(
    (rawText: string) => {
      const now = Date.now()
      if (!rawText || hasDecodedRef.current) return

      const cleanText = rawText.trim()
      // Tránh lặp lại cảnh báo liên tục trên cùng 1 mã không hợp lệ trong vòng 2.5 giây
      if (cleanText === lastInvalidCodeRef.current && now - lastScannedTimeRef.current < 2500) {
        return
      }
      lastScannedTimeRef.current = now
      lastInvalidCodeRef.current = cleanText

      const parsed = parseDocumentCode(cleanText)
      if (parsed.type === 'UNKNOWN') {
        const preview = cleanText.length > 25 ? `${cleanText.slice(0, 22)}...` : cleanText
        setWarningMsg(
          `Đã nhận diện mã: "${preview}" nhưng chưa khớp định dạng CCCD/BHYT. Hãy căn chỉnh vào mã QR trên thẻ CCCD hoặc BHYT.`
        )
        return
      }

      // Quét thành công mã CCCD / BHYT hợp lệ
      hasDecodedRef.current = true
      playScanChime()
      triggerHaptic()

      const displayName =
        parsed.fullName ||
        (parsed.nationalId ? `CCCD: ${parsed.nationalId}` : `BHYT: ${parsed.healthInsuranceNumber}`)
      setSuccessInfo(displayName)
      setWarningMsg('')

      setTimeout(() => {
        stopCamera()
        setOpen(false)
        setSuccessInfo(null)
        onScanned(parsed)
      }, 400)
    },
    [onScanned, stopCamera]
  )

  const startCamera = useCallback(
    async (targetDeviceId?: string) => {
      stopCamera()
      setCameraErr('')
      setWarningMsg('')
      setSuccessInfo(null)
      setCameraLoading(true)
      hasDecodedRef.current = false

      if (!videoRef.current) return

      try {
        const video = videoRef.current
        const reader = getZxingScanner()
        codeReaderRef.current = reader

        // 1. Quét danh sách các camera
        try {
          const videoInputDevices = await reader.listVideoInputDevices()
          if (videoInputDevices && videoInputDevices.length > 0) {
            setCameras(
              videoInputDevices.map((d, index) => ({
                deviceId: d.deviceId,
                label: d.label || `Camera ${index + 1}`,
              }))
            )
          }
        } catch {
          /* ignore */
        }

        // 2. Thiết lập cấu hình camera (Full HD 1080p, ưu tiên camera sau)
        const constraints: MediaStreamConstraints = {
          video: targetDeviceId
            ? {
                deviceId: { exact: targetDeviceId },
                width: { ideal: 1920 },
                height: { ideal: 1080 },
              }
            : {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1920 },
                height: { ideal: 1080 },
              },
          audio: false,
        }

        // 3. Khởi chạy luồng quét liên tục của ZXing
        await reader.decodeFromConstraints(constraints, video, (result) => {
          if (result && !hasDecodedRef.current) {
            console.log('[ZXing Camera] 🎉 Bắt được mã QR từ luồng video:', result.getText())
            handleDecodedText(result.getText())
          }
        })

        // 4. Kiểm tra hỗ trợ đèn Flash (Torch)
        try {
          const stream = video.srcObject as MediaStream | null
          const track = stream?.getVideoTracks()[0]
          if (track) {
            const caps = (track.getCapabilities?.() || {}) as { torch?: boolean }
            setHasFlash(Boolean(caps.torch))
          }
        } catch {
          setHasFlash(false)
        }

        setCameraLoading(false)
      } catch (err: unknown) {
        setCameraLoading(false)
        const isHttpInsecure =
          typeof window !== 'undefined' &&
          !window.isSecureContext &&
          window.location.hostname !== 'localhost' &&
          window.location.hostname !== '127.0.0.1'

        if (isHttpInsecure) {
          setCameraErr(
            'Trình duyệt chặn kích hoạt camera khi truy cập qua HTTP (cần HTTPS). Bạn có thể sử dụng nút "Tải ảnh thẻ CCCD" bên cạnh để nhận diện qua ảnh chụp.'
          )
        } else {
          const errorMsg = err instanceof Error ? err.message : 'Không thể kết nối máy ảnh'
          setCameraErr(
            `Lỗi camera: ${errorMsg}. Vui lòng cấp quyền camera trong cài đặt trình duyệt hoặc sử dụng tính năng tải ảnh bên cạnh.`
          )
        }
      }
    },
    [handleDecodedText, stopCamera]
  )

  // Chuyển đổi camera
  const handleSwitchCamera = async () => {
    if (cameras.length <= 1) return
    const nextIndex = (currentCameraIndex + 1) % cameras.length
    setCurrentCameraIndex(nextIndex)
    const nextDevice = cameras[nextIndex]
    if (nextDevice?.deviceId) {
      await startCamera(nextDevice.deviceId)
    }
  }

  // Bật/tắt đèn pin
  const handleToggleFlash = async () => {
    if (!hasFlash || !videoRef.current) return
    try {
      const stream = videoRef.current.srcObject as MediaStream | null
      const track = stream?.getVideoTracks()[0]
      if (track) {
        const nextFlash = !flashOn
        await track.applyConstraints({
          advanced: [{ torch: nextFlash } as any],
        })
        setFlashOn(nextFlash)
      }
    } catch {
      /* ignore */
    }
  }

  // Quản lý vòng đời modal camera
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        void startCamera()
      }, 150)
      return () => {
        clearTimeout(timer)
        stopCamera()
      }
    } else {
      stopCamera()
      setCameraErr('')
      setWarningMsg('')
      setSuccessInfo(null)
    }
  }, [open, startCamera, stopCamera])

  return (
    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
      {/* Nút 1: Bật camera quét trực tiếp */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-lg border border-brand/30 bg-brand/5 text-primary-700 hover:border-brand hover:bg-brand/10 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
      >
        <QrCode className="w-4 h-4 text-primary-700 shrink-0" />
        <span>Quét mã QR / CCCD</span>
      </button>

      {/* Nút 2: Luồng tải ảnh CCCD riêng biệt hoàn toàn */}
      <DocumentImageUploader onScanned={onScanned} />

      {/* Modal Quét trực tiếp bằng camera */}
      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[999999] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
            role="presentation"
            onClick={() => setOpen(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-5 sm:p-6 border border-slate-100 space-y-4"
              role="dialog"
              aria-labelledby="client-qr-title"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 id="client-qr-title" className="text-sm sm:text-base font-bold text-slate-900">
                      Quét mã QR CCCD / BHYT
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Tự động điền nhanh hồ sơ khám bệnh
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                  aria-label="Đóng"
                  onClick={() => setOpen(false)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Thông báo lỗi */}
              {cameraErr ? (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">{cameraErr}</div>
                </div>
              ) : null}

              {/* Khung máy ảnh viewfinder */}
              <div className="relative w-full h-[320px] sm:h-[360px] bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center shadow-inner">
                {/* Luồng video trực tiếp */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                  autoPlay
                />

                {/* Trạng thái khởi động camera */}
                {cameraLoading && !cameraErr && (
                  <div className="absolute inset-0 z-10 bg-slate-950/80 flex flex-col items-center justify-center text-slate-300 text-xs gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                    <span>Đang khởi động camera…</span>
                  </div>
                )}

                {/* Overlay thành công */}
                {successInfo && (
                  <div className="absolute inset-0 z-30 bg-emerald-950/85 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2.5 p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-bold text-emerald-200">Đã nhận diện thành công!</p>
                    <p className="text-xs text-white font-medium max-w-xs truncate">{successInfo}</p>
                  </div>
                )}

                {/* Khung định vị và tia laser quét */}
                {!cameraErr && !cameraLoading && !successInfo && (
                  <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-6">
                    <div className="relative w-52 h-52 sm:w-56 sm:h-56 rounded-xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-lg" />
                      <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] absolute top-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                  </div>
                )}

                {/* Cảnh báo mã không phải CCCD/BHYT */}
                {warningMsg && !successInfo && (
                  <div className="absolute bottom-3 inset-x-3 z-20 bg-amber-950/90 border border-amber-500/50 text-amber-200 text-[11px] p-2.5 rounded-lg shadow-lg flex items-start gap-2 backdrop-blur-xs">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="flex-1 leading-relaxed">{warningMsg}</span>
                  </div>
                )}

                {/* Nút đèn Flash & Chuyển camera */}
                {!cameraErr && !cameraLoading && (
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                    {hasFlash && (
                      <button
                        type="button"
                        onClick={handleToggleFlash}
                        className={`p-2 rounded-full backdrop-blur-md transition-all cursor-pointer shadow-md ${
                          flashOn
                            ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-400/40'
                            : 'bg-slate-900/70 text-white hover:bg-slate-900'
                        }`}
                        title={flashOn ? 'Tắt đèn Flash' : 'Bật đèn Flash'}
                      >
                        {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
                      </button>
                    )}

                    {cameras.length > 1 && (
                      <button
                        type="button"
                        onClick={handleSwitchCamera}
                        className="p-2 rounded-full bg-slate-900/70 text-white hover:bg-slate-900 backdrop-blur-md transition-all cursor-pointer shadow-md"
                        title="Đổi camera"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {/* Fallback khi không truy cập được camera */}
                {cameraErr && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs gap-3 p-6 text-center z-10">
                    <CameraOff className="w-8 h-8 text-slate-500" />
                    <p className="max-w-xs text-slate-300">
                      Không thể mở camera trực tiếp trong trình duyệt.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Bạn có thể đóng cửa sổ này và nhấn nút &ldquo;Tải ảnh thẻ CCCD&rdquo; để quét ảnh.
                    </p>
                  </div>
                )}
              </div>

              {/* Hướng dẫn ngắn */}
              <p className="text-[11px] text-center text-slate-500">
                Mẹo: Hướng camera vào góc trên bên phải thẻ CCCD, giữ máy vững và đủ ánh sáng.
              </p>

              {/* Footer trong modal */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  className="py-2 px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-all cursor-pointer"
                  onClick={() => setOpen(false)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  )
}

export default DocumentCodeScanner
