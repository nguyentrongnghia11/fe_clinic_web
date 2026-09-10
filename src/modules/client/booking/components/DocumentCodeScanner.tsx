"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Html5Qrcode, Html5QrcodeSupportedFormats, type CameraDevice } from 'html5-qrcode'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'
import {
  Camera,
  Upload,
  SwitchCamera,
  CheckCircle2,
  AlertCircle,
  X,
  QrCode,
} from 'lucide-react'

type Props = {
  onScanned: (data: ScannedDocument) => void
}

// Âm thanh Beep báo quét thành công (Web Audio API)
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
    osc.frequency.exponentialRampToValueAtTime(1900, ctx.currentTime + 0.08)
    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.08)
  } catch {
    // Ignore audio restrictions
  }
}

export function DocumentCodeScanner({ onScanned }: Props) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [message, setMessage] = useState<string>('')
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>('info')
  const [isSuccessFlash, setIsSuccessFlash] = useState(false)

  // Camera state
  const [cameras, setCameras] = useState<CameraDevice[]>([])
  const [activeCameraIndex, setActiveCameraIndex] = useState(0)

  const scannerRef = useRef<Html5Qrcode | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const fileInputOutsideRef = useRef<HTMLInputElement | null>(null)
  const hasDecodedRef = useRef<boolean>(false)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  // Dừng camera và dọn dẹp
  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop()
        }
        scannerRef.current.clear()
      } catch (err) {
        console.warn('Error stopping scanner:', err)
      }
      scannerRef.current = null
    }
  }, [])

  // Xử lý khi quét thành công
  const handleDecodedText = useCallback(
    async (rawText: string) => {
      if (!rawText || hasDecodedRef.current) return

      const parsed = parseDocumentCode(rawText)
      if (parsed.type === 'UNKNOWN') {
        setStatusType('error')
        setMessage('Đã nhận diện mã nhưng không đúng định dạng CCCD/BHYT.')
        return
      }

      hasDecodedRef.current = true
      setIsSuccessFlash(true)
      playSuccessBeep()
      setStatusType('success')

      const label = parsed.type === 'CCCD' ? 'CCCD' : 'BHYT'
      const name = parsed.fullName ? ` · ${parsed.fullName}` : ''
      setMessage(`Nhận diện thành công: ${label}${name}`)

      setTimeout(async () => {
        await stopCamera()
        setOpen(false)
        onScanned(parsed)
      }, 500)
    },
    [onScanned, stopCamera]
  )

  // Khởi chạy camera
  const startCamera = useCallback(
    async (cameraIndex = 0) => {
      await stopCamera()

      setStatusType('info')
      setMessage('Căn mã QR CCCD hoặc mã vạch BHYT vào khung...')

      try {
        const cameraList = await Html5Qrcode.getCameras().catch(() => [])
        setCameras(cameraList)

        const scanner = new Html5Qrcode('qr-reader-viewport', {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          verbose: false,
        })
        scannerRef.current = scanner
        hasDecodedRef.current = false

        const cameraConfig =
          cameraList.length > 0 && cameraList[cameraIndex]
            ? cameraList[cameraIndex].id
            : { facingMode: 'environment' }

        await scanner.start(
          cameraConfig,
          {
            fps: 20,
            videoConstraints: {
              width: { ideal: 1920, min: 1280 },
              height: { ideal: 1080, min: 720 },
              facingMode: 'environment',
            },
          },
          (decodedText) => {
            if (!hasDecodedRef.current) {
              void handleDecodedText(decodedText)
            }
          },
          () => {
            // Ignore per-frame errors
          }
        )
      } catch (err: unknown) {
        setStatusType('error')
        const errorMsg =
          err instanceof Error ? err.message : 'Không thể kết nối máy ảnh'
        if (
          errorMsg.includes('Permission') ||
          errorMsg.includes('NotAllowedError')
        ) {
          setMessage('Quyền truy cập Camera bị từ chối. Vui lòng cấp quyền trong trình duyệt.')
        } else {
          setMessage(`Lỗi mở camera: ${errorMsg}. Bạn có thể tải ảnh từ máy.`)
        }
      }
    },
    [handleDecodedText, stopCamera]
  )

  // Đổi Camera nếu có nhiều camera
  const handleSwitchCamera = async () => {
    if (cameras.length <= 1) return
    const nextIndex = (activeCameraIndex + 1) % cameras.length
    setActiveCameraIndex(nextIndex)
    await startCamera(nextIndex)
  }

  // Quét từ file ảnh tải lên
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setStatusType('info')
    setMessage('Đang phân tích hình ảnh...')

    try {
      const scanner =
        scannerRef.current ||
        new Html5Qrcode('qr-reader-viewport', {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          verbose: false,
        })

      const decodedText = await scanner.scanFile(file, false)
      if (!decodedText) throw new Error('No code detected')
      void handleDecodedText(decodedText)
    } catch {
      setStatusType('error')
      setMessage('Không tìm thấy mã QR/mã vạch rõ nét trên ảnh. Vui lòng thử ảnh khác.')
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  // Quản lý mở/đóng modal
  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        void startCamera(0)
      }, 100)
      return () => clearTimeout(timer)
    } else {
      void stopCamera()
      setMessage('')
      setIsSuccessFlash(false)
    }
  }, [open, startCamera, stopCamera])

  return (
    <>
      {/* Input file ẩn dùng cho cả 2 nút (trong modal và ngoài) */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Input file riêng cho nút bên ngoài */}
      <input
        type="file"
        ref={fileInputOutsideRef}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          // Mở modal trước để render viewport (cần cho Html5Qrcode)
          setOpen(true)
          // Đợi DOM render xong rồi scan
          await new Promise((r) => setTimeout(r, 200))
          const scanner = scannerRef.current ||
            new Html5Qrcode('qr-reader-viewport', {
              formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE, Html5QrcodeSupportedFormats.CODE_128],
              verbose: false,
            })
          try {
            const decoded = await scanner.scanFile(file, false)
            if (decoded) void handleDecodedText(decoded)
          } catch {
            setStatusType('error')
            setMessage('Không tìm thấy mã QR/mã vạch rõ nét trên ảnh. Vui lòng thử ảnh khác.')
          } finally {
            if (fileInputOutsideRef.current) fileInputOutsideRef.current.value = ''
          }
        }}
        accept="image/*"
        className="hidden"
      />

      {/* 2 nút trigger: Quét camera | Tải ảnh */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-sm font-semibold rounded-xl border border-emerald-600 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80 hover:border-emerald-700 transition-all active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Quét QR</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputOutsideRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-sm font-semibold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 transition-all active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Tải ảnh CCCD</span>
        </button>
      </div>

      {open && mounted && createPortal(
        <div className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4">
          <div className="relative flex flex-col w-full max-w-md max-h-[92vh] overflow-hidden rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl text-white">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-900/90 z-10">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold leading-tight">
                    Quét mã CCCD / BHYT
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Tự động điền nhanh hồ sơ khám bệnh
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {cameras.length > 1 && (
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    title="Đổi camera"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                  >
                    <SwitchCamera className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Đổi cam</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Camera Viewport - Tự động ôm khít video, không méo hình, không viền đen */}
            <div className="relative w-full bg-slate-950 overflow-hidden flex items-center justify-center">
              <div
                id="qr-reader-viewport"
                className="w-full relative"
              />

              <style>{`
                #qr-reader-viewport {
                  width: 100% !important;
                  border: none !important;
                  padding: 0 !important;
                }
                #qr-reader-viewport video {
                  width: 100% !important;
                  height: auto !important;
                  display: block !important;
                }
                #qr-reader-viewport canvas {
                  display: none !important;
                }
                #qr-reader-viewport img {
                  display: none !important;
                }
              `}</style>

              {/* Flash trắng khi nhận diện thành công */}
              {isSuccessFlash && (
                <div className="absolute inset-0 bg-white/80 z-30 animate-pulse transition-opacity duration-200" />
              )}

              {/* Khung định vị quét */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
                <div className="relative w-[190px] h-[190px] sm:w-[210px] sm:h-[210px] rounded-2xl border-2 border-dashed border-emerald-400/80 flex items-center justify-center">
                  <div className="absolute -top-1 -left-1 w-6 h-6 border-t-3 border-l-3 border-emerald-400 rounded-tl-xl" />
                  <div className="absolute -top-1 -right-1 w-6 h-6 border-t-3 border-r-3 border-emerald-400 rounded-tr-xl" />
                  <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-3 border-l-3 border-emerald-400 rounded-bl-xl" />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-3 border-r-3 border-emerald-400 rounded-br-xl" />

                  <span className="text-[11px] font-medium text-white/90 bg-black/60 px-3 py-1 rounded-full backdrop-blur-xs shadow-sm">
                    Đặt mã QR lại gần khung
                  </span>
                </div>
              </div>
            </div>

            {/* Trạng thái & Tải ảnh */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 space-y-3">
              {message && (
                <div
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium transition-all ${
                    statusType === 'success'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : statusType === 'error'
                        ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}
                >
                  {statusType === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  {statusType === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />}
                  {statusType === 'info' && <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />}
                  <span className="leading-snug">{message}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700 hover:text-white rounded-xl py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Tải ảnh CCCD / BHYT từ máy</span>
              </button>

              <p className="text-[11px] text-slate-400 text-center">
                💡 Nếu webcam khó bắt nét, bạn có thể dùng điện thoại chụp rõ rồi bấm <strong className="text-slate-300">Tải ảnh</strong>.
              </p>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
export default DocumentCodeScanner
