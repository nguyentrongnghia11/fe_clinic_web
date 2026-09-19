"use client"

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { parseDocumentCode, type ScannedDocument } from '../utils/documentQrParser'
import { QrCode, Upload, Image as ImageIcon } from 'lucide-react'

type Props = {
  onScanned: (data: ScannedDocument) => void
}

const QR_ELEMENT_ID = 'client-doc-qr-reader'

export function DocumentCodeScanner({ onScanned }: Props) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [qrErr, setQrErr] = useState('')
  const [qrImageLoading, setQrImageLoading] = useState(false)

  const scannerRef = useRef<Html5Qrcode | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const fileInputOutsideRef = useRef<HTMLInputElement | null>(null)
  const hasDecodedRef = useRef<boolean>(false)

  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])

  const stopCamera = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop()
        }
        scannerRef.current.clear()
      } catch {
        /* ignore */
      }
      scannerRef.current = null
    }
  }, [])

  const handleDecodedText = useCallback(
    async (rawText: string) => {
      if (!rawText || hasDecodedRef.current) return
      const parsed = parseDocumentCode(rawText)
      if (parsed.type === 'UNKNOWN') {
        setQrErr('Không đúng định dạng mã CCCD hoặc BHYT.')
        return
      }

      hasDecodedRef.current = true
      await stopCamera()
      setOpen(false)
      onScanned(parsed)
    },
    [onScanned, stopCamera]
  )

  const startCamera = useCallback(async () => {
    await stopCamera()
    setQrErr('')
    hasDecodedRef.current = false

    try {
      const scanner = new Html5Qrcode(QR_ELEMENT_ID, {
        verbose: false,
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true,
        },
      })
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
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
        () => {}
      )
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Không thể kết nối máy ảnh'
      setQrErr(`Lỗi camera: ${errorMsg}. Vui lòng kiểm tra quyền camera hoặc tải ảnh mã QR bên dưới.`)
    }
  }, [handleDecodedText, stopCamera])

  const handleQrFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setQrImageLoading(true)
    setQrErr('')

    try {
      const scanner =
        scannerRef.current ||
        new Html5Qrcode(QR_ELEMENT_ID, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          verbose: false,
          experimentalFeatures: {
            useBarCodeDetectorIfSupported: true,
          },
        })

      const decoded = await scanner.scanFile(file, false)
      if (decoded) {
        void handleDecodedText(decoded)
      } else {
        throw new Error('No code detected')
      }
    } catch {
      setQrErr('Không tìm thấy mã rõ nét trên ảnh. Hãy thử ảnh chụp gần và rõ hơn.')
    } finally {
      setQrImageLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      if (fileInputOutsideRef.current) fileInputOutsideRef.current.value = ''
    }
  }

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        void startCamera()
      }, 100)
      return () => clearTimeout(timer)
    } else {
      void stopCamera()
      setQrErr('')
    }
  }, [open, startCamera, stopCamera])

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleQrFileInput}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={fileInputOutsideRef}
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (!file) return
          setOpen(true)
          await new Promise((r) => setTimeout(r, 200))
          void handleQrFileInput(e)
        }}
        accept="image/*"
        className="hidden"
      />

      {/* 2 nút trigger với rounded-xl */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-xl border border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <QrCode className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Quét mã QR / Barcode</span>
        </button>
        <button
          type="button"
          onClick={() => fileInputOutsideRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 h-9 px-3.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
        >
          <Upload className="w-4 h-4 text-slate-500 shrink-0" />
          <span>Tải ảnh CCCD</span>
        </button>
      </div>

      {/* Modal đơn giản, sạch sẽ đúng chuẩn giao diện trong ảnh */}
      {open && mounted && createPortal(
        <div
          className="fixed inset-0 z-[999999] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="presentation"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-100 space-y-4"
            role="dialog"
            aria-labelledby="client-qr-title"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 id="client-qr-title" className="text-base font-bold text-slate-900">
                Quét mã QR lịch hẹn
              </h2>
              <button
                type="button"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="Đóng"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>

            {/* Description */}
            <p className="text-xs text-slate-500">
              Hướng camera vào mã QR trên phiếu khám / điện thoại bệnh nhân, hoặc tải ảnh mã QR bên dưới.
            </p>

            {qrErr ? (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {qrErr}
              </div>
            ) : null}

            {/* Viewport */}
            <div className="w-full bg-slate-950 rounded-xl overflow-hidden aspect-video relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xs gap-2 pointer-events-none z-0">
                <div className="w-4 h-4 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                <span>Đang bật camera…</span>
              </div>
              <div id={QR_ELEMENT_ID} className="w-full h-full relative z-10" />
            </div>

            <style>{`
              #${QR_ELEMENT_ID} {
                width: 100% !important;
                height: 100% !important;
                border: none !important;
                padding: 0 !important;
              }
              #${QR_ELEMENT_ID} video {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: block !important;
              }
              #${QR_ELEMENT_ID} canvas {
                display: none !important;
              }
              #${QR_ELEMENT_ID} img {
                display: none !important;
              }
              #${QR_ELEMENT_ID} #qr-shaded-region {
                display: none !important;
              }
            `}</style>

            {/* Footer Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <label
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shadow-xs transition-all ${
                  qrImageLoading ? 'opacity-60 pointer-events-none' : ''
                }`}
              >
                <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{qrImageLoading ? 'Đang đọc ảnh…' : 'Tải ảnh mã QR'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={qrImageLoading}
                  onChange={handleQrFileInput}
                />
              </label>
              <button
                type="button"
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-all cursor-pointer"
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
