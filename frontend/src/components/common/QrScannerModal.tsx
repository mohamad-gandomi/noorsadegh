"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useRouter } from "next/navigation"
import jsQR from "jsqr"
import {
  Camera,
  Flashlight,
  FlashlightOff,
  ImagePlus,
  RotateCcw,
  ScanLine,
  X,
} from "lucide-react"
import { toast } from "sonner"

interface QrScannerModalProps {
  open: boolean
  onClose: () => void
}

interface DetectedBarcode {
  rawValue?: string
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<DetectedBarcode[]>
}

type BarcodeDetectorConstructor = new (options?: {
  formats?: string[]
}) => BarcodeDetectorInstance

interface ExtendedTrackCapabilities extends MediaTrackCapabilities {
  torch?: boolean
}

interface ExtendedTrackConstraints extends MediaTrackConstraints {
  torch?: boolean
}

const ALLOWED_HOSTS = new Set(["noorsadegh.ir", "www.noorsadegh.ir"])

/**
 * تبدیل متن داخل QR به مسیر داخلی فروشگاه.
 * فقط لینک‌های خود فروشگاه، مسیرهای محصول/QR یا کد/SKU ساده پذیرفته می‌شوند.
 */
function resolveQrTarget(raw: string): string | null {
  const value = raw.trim()
  if (!value) return null

  // مسیر نسبی داخل سایت
  if (value.startsWith("/p/") || value.startsWith("/products/")) {
    return value
  }

  // URL کامل
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value)
      const currentHost =
        typeof window !== "undefined" ? window.location.hostname.toLowerCase() : ""
      const host = parsed.hostname.toLowerCase()
      const isAllowed =
        ALLOWED_HOSTS.has(host) ||
        host === currentHost ||
        host === "localhost" ||
        host === "127.0.0.1"
      if (!isAllowed) return null
      return `${parsed.pathname}${parsed.search}${parsed.hash}` || "/"
    } catch {
      return null
    }
  }

  // کد محصول / SKU ساده (مثلاً NP-104)
  if (/^[A-Za-z0-9._-]{2,64}$/.test(value)) {
    return `/p/${encodeURIComponent(value)}`
  }

  return null
}

function getCameraErrorMessage(err: unknown): string {
  if (typeof window !== "undefined" && !window.isSecureContext) {
    return "دوربین فقط روی اتصال امن (HTTPS) در دسترس است."
  }
  const name = err instanceof Error ? err.name : ""
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "اجازه دسترسی به دوربین داده نشد. از تنظیمات مرورگر اجازه دوربین را فعال کنید یا تصویر QR را انتخاب کنید."
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "دوربین فعالی روی دستگاه پیدا نشد. می‌توانید تصویر QR را انتخاب کنید."
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "دوربین در حال استفاده توسط برنامه دیگری است. آن را ببندید و دوباره تلاش کنید."
  }
  return "راه‌اندازی دوربین انجام نشد. می‌توانید تصویر QR را از گالری یا دوربین انتخاب کنید."
}

export function QrScannerModal({ open, onClose }: QrScannerModalProps) {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)
  const handledRef = useRef(false)
  const scanningBusyRef = useRef(false)
  const lastScanTimeRef = useRef(0)

  const [status, setStatus] = useState<"starting" | "scanning" | "error" | "invalid">("starting")
  const [errorMessage, setErrorMessage] = useState("")
  const [invalidText, setInvalidText] = useState("")
  const [torchSupported, setTorchSupported] = useState(false)
  const [torchOn, setTorchOn] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop()
        } catch {
          // Ignore track stop errors
        }
      })
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setTorchSupported(false)
    setTorchOn(false)
  }, [])

  const handleDecoded = useCallback(
    (rawValue: string) => {
      if (handledRef.current) return
      const target = resolveQrTarget(rawValue)
      if (!target) {
        handledRef.current = true
        stopCamera()
        setInvalidText(rawValue.slice(0, 120))
        setStatus("invalid")
        return
      }

      handledRef.current = true
      stopCamera()
      try {
        navigator.vibrate?.(80)
      } catch {
        // Ignore unsupported vibrate
      }
      toast.success("QR کد شناسایی شد")
      onClose()
      router.push(target)
    },
    [onClose, router, stopCamera]
  )

  useEffect(() => {
    if (!open) {
      stopCamera()
      handledRef.current = false
      setStatus("starting")
      setErrorMessage("")
      setInvalidText("")
      return
    }

    let cancelled = false
    handledRef.current = false
    setStatus("starting")
    setErrorMessage("")
    setInvalidText("")

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)

    const onVisibilityChange = () => {
      if (document.hidden && !handledRef.current) {
        stopCamera()
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange)

    const start = async () => {
      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        if (!cancelled) {
          setErrorMessage(getCameraErrorMessage(new Error("Unsupported")))
          setStatus("error")
        }
        return
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        })

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }

        streamRef.current = stream
        const videoTrack = stream.getVideoTracks()[0]
        if (videoTrack && typeof videoTrack.getCapabilities === "function") {
          const caps = videoTrack.getCapabilities() as ExtendedTrackCapabilities
          setTorchSupported(Boolean(caps.torch))
        }

        const video = videoRef.current
        if (!video) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        video.srcObject = stream
        video.setAttribute("playsinline", "true")
        video.muted = true
        await video.play()

        if (cancelled) return
        setStatus("scanning")

        let detector: BarcodeDetectorInstance | null = null
        const win = window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor }
        if (typeof win.BarcodeDetector === "function") {
          try {
            detector = new win.BarcodeDetector({ formats: ["qr_code"] })
          } catch {
            detector = null
          }
        }

        const scanLoop = async (timestamp: number) => {
          if (cancelled || handledRef.current) return
          const v = videoRef.current
          if (
            v &&
            v.readyState >= 2 &&
            !scanningBusyRef.current &&
            timestamp - lastScanTimeRef.current >= 140
          ) {
            lastScanTimeRef.current = timestamp
            scanningBusyRef.current = true
            try {
              // مسیر سریع روی اندروید کروم (BarcodeDetector بومی)
              if (detector) {
                try {
                  const codes = await detector.detect(v)
                  const hit = codes.find((c) => c.rawValue && c.rawValue.trim())
                  if (hit?.rawValue) {
                    handleDecoded(hit.rawValue)
                    return
                  }
                } catch {
                  // Fallback to jsQR
                }
              }

              // مسیر سازگار با iOS Safari و همه مرورگرها (jsQR)
              const canvas = canvasRef.current
              if (canvas && v.videoWidth > 0 && v.videoHeight > 0) {
                const size = Math.min(v.videoWidth, v.videoHeight)
                const sx = Math.floor((v.videoWidth - size) / 2)
                const sy = Math.floor((v.videoHeight - size) / 2)
                const targetSize = Math.min(size, 640)
                if (canvas.width !== targetSize || canvas.height !== targetSize) {
                  canvas.width = targetSize
                  canvas.height = targetSize
                }
                const ctx = canvas.getContext("2d", { willReadFrequently: true })
                if (ctx) {
                  ctx.drawImage(v, sx, sy, size, size, 0, 0, targetSize, targetSize)
                  const imgData = ctx.getImageData(0, 0, targetSize, targetSize)
                  const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
                    inversionAttempts: "dontInvert",
                  })
                  if (decoded?.data) {
                    handleDecoded(decoded.data)
                    return
                  }
                }
              }
            } finally {
              scanningBusyRef.current = false
            }
          }
          rafRef.current = requestAnimationFrame(scanLoop)
        }

        rafRef.current = requestAnimationFrame(scanLoop)
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(getCameraErrorMessage(err))
          setStatus("error")
        }
      }
    }

    start()

    return () => {
      cancelled = true
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      stopCamera()
    }
  }, [open, attempt, handleDecoded, onClose, stopCamera])

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0]
    if (!track || !torchSupported) return
    const next = !torchOn
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as ExtendedTrackConstraints],
      })
      setTorchOn(next)
    } catch {
      toast.error("تغییر وضعیت فلش انجام نشد")
    }
  }

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    try {
      const objectUrl = URL.createObjectURL(file)
      const img = new Image()
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error("Image load failed"))
        img.src = objectUrl
      })

      const maxDim = 1024
      const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
      const width = Math.max(1, Math.round(img.naturalWidth * scale))
      const height = Math.max(1, Math.round(img.naturalHeight * scale))
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      URL.revokeObjectURL(objectUrl)
      if (!ctx) throw new Error("No canvas context")

      ctx.drawImage(img, 0, 0, width, height)
      const imageData = ctx.getImageData(0, 0, width, height)
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "attemptBoth",
      })
      if (decoded?.data) {
        handleDecoded(decoded.data)
      } else {
        toast.error("QR کد معتبری در این تصویر پیدا نشد")
      }
    } catch {
      toast.error("خواندن تصویر انجام نشد")
    }
  }

  if (!open || !mounted) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[150] h-[100dvh] bg-[#040B18] text-white flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="اسکنر QR کد محصول"
    >
      {/* ویدیو دوربین */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          status === "scanning" ? "opacity-100" : "opacity-0"
        }`}
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFilePick}
        className="hidden"
      />

      {/* نوار بالا */}
      <div
        className="relative z-10 flex items-center justify-between px-4 pb-3 bg-gradient-to-b from-black/75 via-black/40 to-transparent"
        style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}
      >
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm grid place-items-center">
            <ScanLine className="w-[18px] h-[18px] text-[#7AB3FF]" />
          </div>
          <div>
            <h2 className="text-sm font-black">اسکن QR کد محصول</h2>
            <p className="text-[11px] text-white/75">نورصادق</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {torchSupported && status === "scanning" && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={torchOn ? "خاموش کردن فلش" : "روشن کردن فلش"}
              className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm grid place-items-center transition-colors"
            >
              {torchOn ? (
                <FlashlightOff className="w-[18px] h-[18px] text-amber-300" />
              ) : (
                <Flashlight className="w-[18px] h-[18px] text-white" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن اسکنر"
            className="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm grid place-items-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* بخش مرکزی و کادر اسکن */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
        {(status === "starting" || status === "scanning") && (
          <>
            <div className="relative w-[min(74vw,290px)] aspect-square rounded-3xl shadow-[0_0_0_9999px_rgba(4,11,24,0.58)] overflow-hidden">
              {/* گوشه‌های کادر اسکن */}
              <span className="absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 border-[#5CA4FF] rounded-tr-3xl" />
              <span className="absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 border-[#5CA4FF] rounded-tl-3xl" />
              <span className="absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 border-[#5CA4FF] rounded-br-3xl" />
              <span className="absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 border-[#5CA4FF] rounded-bl-3xl" />

              {/* خط اسکن متحرک بالا و پایین */}
              <div className="qr-scan-line absolute inset-x-4 h-[3px] rounded-full bg-gradient-to-r from-transparent via-[#5CA4FF] to-transparent shadow-[0_0_16px_4px_rgba(92,164,255,0.75)]" />

              {status === "starting" && (
                <div className="absolute inset-0 bg-[#091D3E]/85 flex flex-col items-center justify-center gap-2.5 text-center p-4">
                  <Camera className="w-8 h-8 text-[#7AB3FF] animate-pulse" />
                  <p className="text-xs font-bold text-white/90">
                    در حال اتصال به دوربین...
                  </p>
                </div>
              )}
            </div>

            <p className="mt-6 text-center text-xs font-bold text-white/90 leading-6 max-w-xs drop-shadow">
              QR کد محصول را داخل کادر قرار دهید تا صفحه محصول باز و به سبد اضافه شود.
            </p>
          </>
        )}

        {status === "error" && (
          <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-5 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-300 grid place-items-center mx-auto">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold leading-6 text-white/90">{errorMessage}</p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
                className="h-10 rounded-xl bg-brand-primary hover:bg-[#195ec2] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>تلاش مجدد با دوربین</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <ImagePlus className="w-4 h-4" />
                <span>انتخاب تصویر QR از گالری</span>
              </button>
            </div>
          </div>
        )}

        {status === "invalid" && (
          <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-5 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-300 grid place-items-center mx-auto">
              <ScanLine className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-black text-white">
                این QR کد مربوط به فروشگاه نورصادق نیست
              </p>
              <p dir="ltr" className="text-[11px] text-white/65 break-all font-mono">
                {invalidText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="w-full h-10 rounded-xl bg-brand-primary hover:bg-[#195ec2] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>اسکن مجدد</span>
            </button>
          </div>
        )}
      </div>

      {/* نوار پایین: انتخاب تصویر جایگزین */}
      <div
        className="relative z-10 px-4 pt-3 bg-gradient-to-t from-black/75 via-black/40 to-transparent flex items-center justify-center"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/15 text-xs font-bold text-white flex items-center gap-2 transition-colors"
        >
          <ImagePlus className="w-4 h-4 text-[#7AB3FF]" />
          <span>انتخاب عکس QR از گالری</span>
        </button>
      </div>
    </div>,
    document.body
  )
}
