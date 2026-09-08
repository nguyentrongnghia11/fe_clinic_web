"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import QrScanner from 'qr-scanner'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'
import { Button } from '@/modules/client/common/components/ui/Button'
import {
  Camera,
  Upload,
  Zap,
  ZapOff,
  SwitchCamera,
  ZoomIn,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
} from 'lucide-react'

type Props = {
  onScanned: (data: ScannedDocument) => void
}

// Âm thanh Beep báo quét thành công chuẩn ngân hàng (Web Audio API)
function playSuccessBeep() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const ctx = new AudioContextClass()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1400, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1900, ctx.currentTime + 0.1)
    gain.gain.setValueAtTime(0.25, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.1)
  } catch {
    // Ignore audio restriction
  }
}

// Phản hồi rung haptic trên thiết bị di động
function triggerHaptic() {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([60, 40, 60])
    }
  } catch {
    // Ignore
  }
}

export default function DocumentCodeScanner({ onScanned }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const qrScannerRef = useRef<QrScanner | null>(null)

  const [open, setOpen] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [message, setMessage] = useState('')
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>('info')
  const [isSuccessFlash, setIsSuccessFlash] = useState(false)

  // Hardware controls state
  const [hasTorch, setHasTorch] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [cameras, setCameras] = useState<QrScanner.Camera[]>([])
  const [activeCameraIndex, setActiveCameraIndex] = useState(0)
  const [zoomLevel, setZoomLevel] = useState<number>(1)
  const [maxZoom, setMaxZoom] = useState<number>(1)

  // Dừng camera và giải phóng tài nguyên
  const stopCamera = useCallback(() => {
    if (qrScannerRef.current) {
      try {
        qrScannerRef.current.stop()
        qrScannerRef.current.destroy()
      } catch {
        // Ignore destruction errors
      }
      qrScannerRef.current = null
    }
    setScanning(false)
    setTorchOn(false)
  }, [])

  // Xử lý khi quét thành công
  const handleDecodedText = useCallback(
    (rawText: string) => {
      if (!rawText) return
      const parsed = parseDocumentCode(rawText)

      if (parsed.type === 'UNKNOWN') {
        setStatusType('error')
        setMessage('Đã đọc được mã nhưng không đúng định dạng CCCD/BHYT.')
        return
      }

      setIsSuccessFlash(true)
      playSuccessBeep()
      triggerHaptic()
      setStatusType('success')

      const label = parsed.type === 'CCCD' ? 'CCCD' : 'BHYT'
      const name = parsed.fullName ? ` · ${parsed.fullName}` : ''
      setMessage(`Đã nhận diện: ${label}${name}`)

      setTimeout(() => {
        stopCamera()
        setOpen(false)
        onScanned(parsed)
      }, 550)
    },
    [onScanned, stopCamera]
  )

  // Khởi chạy camera với qr-scanner (siêu nhẹ, Web Worker + Native BarcodeDetector)
  const startCamera = useCallback(
    async (cameraIndex = 0) => {
      if (!videoRef.current) return
      stopCamera()

      setStatusType('info')
      setMessage('Đang khởi động camera Full HD...')

      try {
        // Liệt kê danh sách camera khả dụng
        const cameraList = await QrScanner.listCameras(true).catch(() => [])
        setCameras(cameraList)

        const preferredCamera =
          cameraList.length > 0 && cameraList[cameraIndex]
            ? cameraList[cameraIndex].id
            : 'environment'

        const scanner = new QrScanner(
          videoRef.current,
          (result) => {
            const text = typeof result === 'string' ? result : result.data
            handleDecodedText(text)
          },
          {
            preferredCamera,
            maxScansPerSecond: 25,
            highlightScanRegion: false,
            highlightCodeOutline: false,
            returnDetailedScanResult: true,
            onDecodeError: () => {
              // Bỏ qua các frame chưa bắt được mã để không spam console
            },
          }
        )

        qrScannerRef.current = scanner
        await scanner.start()
        setScanning(true)
        setMessage('Căn mã QR vào giữa khung hình (giữ khoảng cách 15–20cm)')

        // Kiểm tra tính năng Flash
        try {
          const flashAvailable = await scanner.hasFlash()
          setHasTorch(flashAvailable)
        } catch {
          setHasTorch(false)
        }

        // Kiểm tra tính năng Zoom
        try {
          const videoEl = scanner.$video
          const stream = videoEl.srcObject as MediaStream | null
          const track = stream?.getVideoTracks()?.[0]
          if (track && 'getCapabilities' in track) {
            const caps = (track.getCapabilities?.() || {}) as {
              zoom?: { min: number; max: number }
            }
            if (caps.zoom && caps.zoom.max > 1) {
              setMaxZoom(Math.min(caps.zoom.max, 3))
            }
          }
        } catch {
          setMaxZoom(1)
        }
      } catch (err: unknown) {
        console.error('QrScanner start error:', err)
        setStatusType('error')
        const errorMsg =
          err instanceof Error ? err.message : 'Không thể kết nối máy ảnh'
        if (
          errorMsg.includes('Permission') ||
          errorMsg.includes('NotAllowedError')
        ) {
          setMessage(
            'Quyền truy cập Camera bị từ chối. Vui lòng cấp quyền trong cài đặt trình duyệt.'
          )
        } else {
          setMessage(`Lỗi mở camera: ${errorMsg}. Vui lòng thử tải ảnh chụp CCCD.`)
        }
        setScanning(false)
      }
    },
    [handleDecodedText, stopCamera]
  )

  // Điều khiển Zoom
  const handleZoom = async (targetZoom: number) => {
    setZoomLevel(targetZoom)
    try {
      const scanner = qrScannerRef.current
      if (!scanner) return
      const stream = scanner.$video.srcObject as MediaStream | null
      const track = stream?.getVideoTracks()?.[0]
      if (track && 'applyConstraints' in track) {
        await track.applyConstraints({
          advanced: [{ zoom: targetZoom } as MediaTrackConstraintSet],
        })
      }
    } catch {
      // Zoom not supported on this browser/lens
    }
  }

  // Bật/tắt Flash
  const handleToggleTorch = async () => {
    const scanner = qrScannerRef.current
    if (!scanner) return
    try {
      await scanner.toggleFlash()
      setTorchOn(scanner.isFlashOn())
    } catch (err) {
      console.warn('Torch toggle failed:', err)
    }
  }

  // Đổi Camera
  const handleSwitchCamera = async () => {
    if (cameras.length <= 1) return
    const nextIndex = (activeCameraIndex + 1) % cameras.length
    setActiveCameraIndex(nextIndex)
    await startCamera(nextIndex)
  }

  // Quét từ ảnh tải lên (Dùng QrScanner.scanImage tối ưu)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setStatusType('info')
    setMessage('Đang phân tích hình ảnh CCCD/BHYT...')

    try {
      const result = await QrScanner.scanImage(file, {
        returnDetailedScanResult: true,
        alsoTryWithoutScanRegion: true,
      })

      const text = typeof result === 'string' ? result : result.data
      handleDecodedText(text)
    } catch {
      setStatusType('error')
      setMessage(
        'Không tìm thấy mã QR hợp lệ trên ảnh. Vui lòng chụp rõ nét hơn hoặc quét trực tiếp bằng camera.'
      )
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Quản lý đóng mở modal
  useEffect(() => {
    if (open) {
      void startCamera(0)
    } else {
      stopCamera()
      setMessage('')
      setIsSuccessFlash(false)
      setZoomLevel(1)
    }
    return () => {
      stopCamera()
    }
  }, [open, startCamera, stopCamera])

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 border-emerald-600 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-100/70 hover:border-emerald-700 shadow-2xs font-semibold px-4 py-2 text-sm rounded-xl transition-all active:scale-95"
      >
        <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
        <span>Quét QR CCCD / BHYT</span>
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-4">
          <div className="relative flex flex-col w-full max-w-md max-h-[92vh] overflow-hidden rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl text-white">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/90 z-10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    Quét mã CCCD / BHYT
                  </h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Tự động điền nhanh hồ sơ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Camera Viewport */}
            <div className="relative flex-1 min-h-[360px] max-h-[460px] bg-black overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                autoPlay
              />

              {/* Flash trắng khi nhận diện thành công */}
              {isSuccessFlash && (
                <div className="absolute inset-0 bg-white/80 z-30 animate-pulse transition-opacity duration-200" />
              )}

              {/* Viewfinder Banking Reticle */}
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center z-10">
                {/* Dark Mask Around Reticle */}
                <div className="relative w-64 h-64 sm:w-72 sm:h-72">
                  {/* Glowing Reticle Border */}
                  <div className="absolute inset-0 rounded-2xl border-2 border-emerald-400/40 shadow-[0_0_25px_rgba(52,211,153,0.25)]" />

                  {/* 4 Góc Reticle bo cong kiểu Ngân hàng */}
                  <div className="absolute -top-1 -left-1 w-7 h-7 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl shadow-[0_0_12px_#34d399]" />
                  <div className="absolute -top-1 -right-1 w-7 h-7 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl shadow-[0_0_12px_#34d399]" />
                  <div className="absolute -bottom-1 -left-1 w-7 h-7 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl shadow-[0_0_12px_#34d399]" />
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 border-b-4 border-r-4 border-emerald-400 rounded-br-xl shadow-[0_0_12px_#34d399]" />

                  {/* Animated Laser Scanning Line */}
                  {scanning && (
                    <div className="absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_14px_#34d399] animate-[scanner-laser_2s_ease-in-out_infinite]" />
                  )}
                </div>

                <p className="mt-4 text-[12px] font-medium text-slate-300 bg-slate-950/75 px-3 py-1 rounded-full backdrop-blur-xs border border-white/10 shadow-sm">
                  Căn mã QR vào giữa khung (khoảng cách 15–20cm)
                </p>
              </div>

              {/* Hardware Controls Overlaid (Flash, Zoom, Switch) */}
              <div className="absolute bottom-4 left-0 right-0 z-20 flex items-center justify-center gap-2 px-4 pointer-events-auto">
                {/* Flash Toggle */}
                {hasTorch && (
                  <button
                    type="button"
                    onClick={handleToggleTorch}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all shadow-md ${
                      torchOn
                        ? 'bg-amber-400 text-slate-950 shadow-amber-400/40'
                        : 'bg-slate-900/80 text-white border border-slate-700 hover:bg-slate-800'
                    }`}
                  >
                    {torchOn ? (
                      <Zap className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <ZapOff className="w-3.5 h-3.5" />
                    )}
                    <span>{torchOn ? 'Tắt đèn' : 'Bật đèn'}</span>
                  </button>
                )}

                {/* Zoom Control */}
                {maxZoom > 1 && (
                  <div className="flex items-center bg-slate-900/85 backdrop-blur-md border border-slate-700 rounded-full p-0.5 shadow-md">
                    <button
                      type="button"
                      onClick={() => handleZoom(1)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all ${
                        zoomLevel === 1
                          ? 'bg-emerald-500 text-slate-950 shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      1x
                    </button>
                    <button
                      type="button"
                      onClick={() => handleZoom(1.5)}
                      className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all ${
                        zoomLevel === 1.5
                          ? 'bg-emerald-500 text-slate-950 shadow-xs'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      1.5x
                    </button>
                    {maxZoom >= 2 && (
                      <button
                        type="button"
                        onClick={() => handleZoom(2)}
                        className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all ${
                          zoomLevel === 2
                            ? 'bg-emerald-500 text-slate-950 shadow-xs'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        2x
                      </button>
                    )}
                  </div>
                )}

                {/* Switch Camera */}
                {cameras.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-900/80 text-white border border-slate-700 hover:bg-slate-800 backdrop-blur-md transition-all shadow-md"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                    <span>Đổi cam</span>
                  </button>
                )}
              </div>
            </div>

            {/* Status & Feedback Area */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
              {message && (
                <div
                  className={`flex items-center gap-2.5 p-3 rounded-xl text-xs font-medium transition-all ${
                    statusType === 'success'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : statusType === 'error'
                        ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {statusType === 'success' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  {statusType === 'error' && (
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  {statusType === 'info' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  )}
                  <span className="leading-snug">{message}</span>
                </div>
              )}

              {/* Upload image fallback */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white rounded-xl py-2.5 text-xs font-semibold transition-colors"
                >
                  <Upload className="w-4 h-4 text-slate-400" />
                  <span>Tải ảnh CCCD / BHYT từ máy</span>
                </Button>
              </div>

              {/* Guide tips */}
              <div className="text-[11px] text-slate-400 leading-relaxed text-center space-y-0.5">
                <p>
                  💡 <span className="text-slate-300 font-medium">Mẹo:</span> Nếu
                  phòng tối, hãy bấm{' '}
                  <strong className="text-emerald-400">Bật đèn</strong>. Đặt thẻ
                  song song với mặt phẳng camera để không bị lóa sáng.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Style laser animation */}
      <style jsx>{`
        @keyframes scanner-laser {
          0% {
            top: 6%;
            opacity: 0.2;
          }
          50% {
            top: 92%;
            opacity: 1;
          }
          100% {
            top: 6%;
            opacity: 0.2;
          }
        }
      `}</style>
    </>
  )
}
