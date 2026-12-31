import { useEffect, useRef, useState } from 'react'
import { Check, Crop, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react'

interface PhotoCropModalProps {
  file: File
  onCancel: () => void
  onCropped: (croppedFile: File, previewUrl: string) => void
}

export function PhotoCropModal({ file, onCancel, onCropped }: PhotoCropModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1)
  const [offsetX, setOffsetX] = useState(0)
  const [offsetY, setOffsetY] = useState(0)

  useEffect(() => {
    let cancelled = false
    const reader = new FileReader()
    reader.onload = () => {
      if (cancelled || typeof reader.result !== 'string') return
      const image = new Image()
      image.onload = () => {
        if (!cancelled) setImg(image)
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
    return () => {
      cancelled = true
      if (reader.readyState === FileReader.LOADING) {
        reader.abort()
      }
    }
  }, [file])

  useEffect(() => {
    if (!img || !canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const size = 280
    canvas.width = size
    canvas.height = size

    ctx.fillStyle = '#F7F9F8'
    ctx.fillRect(0, 0, size, size)

    const baseScale = Math.max(size / img.width, size / img.height)
    const scale = baseScale * zoom
    const drawW = img.width * scale
    const drawH = img.height * scale
    const x = (size - drawW) / 2 + offsetX
    const y = (size - drawH) / 2 + offsetY

    ctx.drawImage(img, x, y, drawW, drawH)
  }, [img, zoom, offsetX, offsetY])

  function handleSave() {
    if (!canvasRef.current) return
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.85)
    canvasRef.current.toBlob(
      (blob) => {
        if (!blob) return
        const croppedFile = new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' })
        onCropped(croppedFile, dataUrl)
      },
      'image/jpeg',
      0.85
    )
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#E5EAE7] max-w-sm w-full p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#145A43] flex items-center gap-2">
            <Crop className="h-4 w-4" />
            Preview &amp; Crop Photo
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel crop"
            className="h-9 w-9 rounded-lg hover:bg-[#F7F9F8] flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            className="w-[240px] h-[240px] rounded-2xl border-2 border-[#145A43]/30 bg-[#F7F9F8]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ZoomOut className="h-4 w-4 text-[#52635D]" />
            <label className="field-caption"><span>Zoom</span><input
              type="range"
              min="1"
              max="2.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-[#145A43]"
            /></label>
            <ZoomIn className="h-4 w-4 text-[#52635D]" />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-[#52635D]">
            <label className="space-y-1">
              <span>Horizontal</span>
              <input
                type="range"
                min="-100"
                max="100"
                value={offsetX}
                onChange={(e) => setOffsetX(Number(e.target.value))}
                className="w-full accent-[#145A43]"
              />
            </label>
            <label className="space-y-1">
              <span>Vertical</span>
              <input
                type="range"
                min="-100"
                max="100"
                value={offsetY}
                onChange={(e) => setOffsetY(Number(e.target.value))}
                className="w-full accent-[#145A43]"
              />
            </label>
          </div>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setZoom(1)
              setOffsetX(0)
              setOffsetY(0)
            }}
            className="min-h-[44px] px-3 rounded-xl border border-[#E5EAE7] text-sm font-medium inline-flex items-center gap-1.5"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 min-h-[44px] rounded-xl bg-[#145A43] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="h-4 w-4" />
            Use Photo
          </button>
        </div>
      </div>
    </div>
  )
}
