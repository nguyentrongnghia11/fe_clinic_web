"use client"

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import QrScanner from 'qr-scanner'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'
import {
  QrCode,
  Upload,
  Image as ImageIcon,
  CameraOff,
  Zap,
  ZapOff,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Camera,
  X,
  Loader2,
} from 'lucide-react'

type Props = {
  onScanned: (data: ScannedDocument) => void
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

export function DocumentCodeScanner({ onScanned }: Props) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(true)
  const [cameraErr, setCameraErr] = useState('')
  const [warningMsg, setWarningMsg] = useState('')
  const [successInfo, setSuccessInfo] = useState<string | null>(null)
  const [hasFlash, setHasFlash] = useState(false)
  const [flashOn, setFlashOn] = useState(false)
  const [cameras, setCameras] = useState<QrScanner.Camera[]>([])
  const [currentCameraIndex, setCurrentCameraIndex] = useState(0)
  const [qrImageLoading, setQrImageLoading] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const scannerRef = useRef<QrScanner | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cameraCaptureInputRef = useRef<HTMLInputElement | null>(null)
  const fileInputOutsideRef = useRef<HTMLInputElement | null>(null)
  const hasDecodedRef = useRef<boolean>(false)
  const lastScannedTimeRef = useRef<number>(0)
  const lastInvalidCodeRef = useRef<string>('')

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const stopCamera = useCallback(() => {
    if (scannerRef.current) {
      try {
        scannerRef.current.stop()
        scannerRef.current.destroy()
      } catch {
        /* ignore */
      }
      scannerRef.current = null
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

  const startCamera = useCallback(async () => {
    stopCamera()
    setCameraErr('')
    setWarningMsg('')
    setSuccessInfo(null)
    setCameraLoading(true)
    hasDecodedRef.current = false

    if (!videoRef.current) return

    try {
      const video = videoRef.current

      const scanner = new QrScanner(
        video,
        (result) => {
          if (!hasDecodedRef.current) {
            handleDecodedText(result.data)
          }
        },
        {
          onDecodeError: () => {
            // Không làm gì với lỗi từng frame tìm không thấy QR (bình thường)
          },
          preferredCamera: 'environment',
          maxScansPerSecond: 25,
          highlightScanRegion: false,
          highlightCodeOutline: true,
          // Quét toàn bộ khung hình camera (không crop) giúp bắt mã cực nhạy như app chụp ảnh gốc
          calculateScanRegion: (v) => ({
            x: 0,
            y: 0,
            width: v.videoWidth,
            height: v.videoHeight,
          }),
          returnDetailedScanResult: true,
        }
      )

      scannerRef.current = scanner
      await scanner.start()

      // Kiểm tra hỗ trợ đèn Flash (Torch)
      try {
        const flashAvailable = await scanner.hasFlash()
        setHasFlash(flashAvailable)
      } catch {
        setHasFlash(false)
      }

      // Danh sách camera để hỗ trợ chuyển đổi ống kính
      try {
        const cameraList = await QrScanner.listCameras(false)
        if (cameraList && cameraList.length > 1) {
          setCameras(cameraList)
        }
      } catch {
        /* ignore */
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
          'Trình duyệt di động chặn kích hoạt trực tiếp camera khi truy cập qua HTTP (cần HTTPS). Vui lòng nhấn nút "Tải ảnh CCCD" bên dưới để chụp ảnh bằng camera gốc hoặc chọn ảnh.'
        )
      } else {
        const errorMsg = err instanceof Error ? err.message : 'Không thể kết nối máy ảnh'
        setCameraErr(
          `Lỗi camera: ${errorMsg}. Vui lòng cấp quyền camera trong cài đặt trình duyệt hoặc sử dụng tính năng tải ảnh bên dưới.`
        )
      }
    }
  }, [handleDecodedText, stopCamera])

  // Chuyển đổi camera
  const handleSwitchCamera = async () => {
    if (!scannerRef.current || cameras.length <= 1) return
    const nextIndex = (currentCameraIndex + 1) % cameras.length
    setCurrentCameraIndex(nextIndex)
    try {
      await scannerRef.current.setCamera(cameras[nextIndex].id)
      const flashAvailable = await scannerRef.current.hasFlash()
      setHasFlash(flashAvailable)
      setFlashOn(false)
    } catch {
      /* ignore */
    }
  }

  // Bật/tắt đèn pin
  const handleToggleFlash = async () => {
    if (!scannerRef.current || !hasFlash) return
    try {
      await scannerRef.current.toggleFlash()
      setFlashOn(scannerRef.current.isFlashOn())
    } catch {
      /* ignore */
    }
  }

  // Quét ảnh từ file tải lên hoặc ảnh chụp
  const handleScanImageFile = async (file: File) => {
    setQrImageLoading(true)
    setCameraErr('')
    setWarningMsg('')

    try {
      const result = await QrScanner.scanImage(file, {
        returnDetailedScanResult: true,
        alsoTryWithoutScanRegion: true,
      })

      if (result && result.data) {
        handleDecodedText(result.data)
      } else {
        throw new Error('No QR detected')
      }
    } catch {
      setCameraErr(
        'Không tìm thấy mã QR trên ảnh. Vui lòng chụp lại gần hơn, rõ nét mã QR góc trên bên phải thẻ CCCD.'
      )
    } finally {
      setQrImageLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      if (cameraCaptureInputRef.current) cameraCaptureInputRef.current.value = ''
      if (fileInputOutsideRef.current) fileInputOutsideRef.current.value = ''
    }
  }

  // Quản lý vòng đời modal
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
    <>
      {/* File input ẩn cho việc chọn ảnh từ máy */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleScanImageFile(file)
        }}
        accept="image/*"
        className="hidden"
      />

      {/* File input trực tiếp kích hoạt camera chụp ảnh gốc của điện thoại */}
      <input
        type="file"
        ref={cameraCaptureInputRef}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) void handleScanImageFile(file)
        }}
        accept="image/*"
        capture="environment"
        className="hidden"
      />

      {/* Nút bên ngoài: Tải ảnh trực tiếp */}
      <input
        type="file"
        ref={fileInputOutsideRef}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          setOpen(true)
          await new Promise((r) => setTimeout(r, 200))
          void handleScanImageFile(file)
        }}
        accept="image/*"
        className="hidden"
      />

      {/* 2 nút bấm hiển thị trên form đặt lịch */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-lg border border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Quét mã QR / CCCD</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputOutsideRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Tải ảnh thẻ CCCD</span>
        </button>
      </div>

      {/* Modal Quét QR trực tiếp với camera siêu nhạy */}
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

              {/* Thông báo lỗi hoặc cảnh báo */}
              {cameraErr ? (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1">{cameraErr}</div>
                </div>
              ) : null}

              {/* Khung máy ảnh viewfinder */}
              <div className="relative w-full h-[320px] sm:h-[360px] bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center shadow-inner">
                {/* Video hiển thị luồng camera trực tiếp */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                  autoPlay
                />

                {/* Loading camera state */}
                {cameraLoading && !cameraErr && (
                  <div className="absolute inset-0 z-10 bg-slate-950/80 flex flex-col items-center justify-center text-slate-300 text-xs gap-2">
                    <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                    <span>Đang khởi động camera…</span>
                  </div>
                )}

                {/* Success Overlay khi quét trúng */}
                {successInfo && (
                  <div className="absolute inset-0 z-30 bg-emerald-950/85 backdrop-blur-xs flex flex-col items-center justify-center text-white gap-2.5 p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <p className="text-sm font-bold text-emerald-200">Đã nhận diện thành công!</p>
                    <p className="text-xs text-white font-medium max-w-xs truncate">{successInfo}</p>
                  </div>
                )}

                {/* Khung ngắm quét mã và vạch laser (chỉ hiển thị khi camera đang chạy bình thường) */}
                {!cameraErr && !cameraLoading && !successInfo && (
                  <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center p-6">
                    {/* Hộp định vị góc */}
                    <div className="relative w-52 h-52 sm:w-56 sm:h-56 rounded-xl overflow-hidden shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
                      {/* 4 góc viền bo */}
                      <div className="absolute top-0 left-0 w-6 h-6 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-lg" />
                      <div className="absolute top-0 right-0 w-6 h-6 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-lg" />
                      <div className="absolute bottom-0 left-0 w-6 h-6 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-lg" />
                      <div className="absolute bottom-0 right-0 w-6 h-6 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-lg" />

                      {/* Vạch quét laser mượt mà */}
                      <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#34d399] absolute top-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                  </div>
                )}

                {/* Floating warning khi quét trúng mã khác nhưng không phải CCCD/BHYT */}
                {warningMsg && !successInfo && (
                  <div className="absolute bottom-3 inset-x-3 z-20 bg-amber-950/90 border border-amber-500/50 text-amber-200 text-[11px] p-2.5 rounded-lg shadow-lg flex items-start gap-2 backdrop-blur-xs">
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span className="flex-1 leading-relaxed">{warningMsg}</span>
                  </div>
                )}

                {/* Nút công cụ trên màn hình camera (Flash & Đổi Camera) */}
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

                {/* Trạng thái lỗi không mở được camera */}
                {cameraErr && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs gap-3 p-6 text-center z-10">
                    <CameraOff className="w-8 h-8 text-slate-500" />
                    <p className="max-w-xs text-slate-300">
                      Không thể mở camera trực tiếp trong trình duyệt.
                    </p>
                    <button
                      type="button"
                      onClick={() => cameraCaptureInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Chụp ảnh bằng Camera điện thoại</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Hướng dẫn ngắn */}
              <p className="text-[11px] text-center text-slate-500">
                Mẹo: Hướng camera vào góc trên bên phải thẻ CCCD, giữ máy vững và đủ ánh sáng.
              </p>

              {/* Thanh nút bấm hỗ trợ tải ảnh hoặc chụp camera gốc */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={qrImageLoading}
                  className="flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  {qrImageLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  <span>{qrImageLoading ? 'Đang đọc ảnh…' : 'Tải ảnh CCCD'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraCaptureInputRef.current?.click()}
                  disabled={qrImageLoading}
                  className="flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 shadow-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Chụp ảnh thẻ</span>
                </button>

                <button
                  type="button"
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition-all cursor-pointer"
                  onClick={() => setOpen(false)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default DocumentCodeScanner
