"use client";

import { cn } from "@/app/helper/util";
import { useCallback, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { usePopupTransition } from "./usePopupTransition";

// ─────────────────────────────────────────────
// Canvas helper: returns a cropped Blob (JPEG)
// ─────────────────────────────────────────────
async function getCroppedBlob(
  imageSrc: string,
  pixelCrop: Area,
): Promise<Blob> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.addEventListener("load", () => resolve(img));
    img.addEventListener("error", reject);
    img.src = imageSrc;
  });

  const canvas = document.createElement("canvas");
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context is not available");

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height,
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob returned null"));
      },
      "image/jpeg",
      0.9,
    );
  });
}

// ─────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────
type AvatarCropPopupProps = {
  /** Object-URL of the raw selected image */
  imageSrc: string;
  /** Called with the cropped Blob when user clicks Simpan */
  onSave: (blob: Blob) => Promise<void>;
  /** Called when user dismisses the popup */
  onClose: () => void;
  isSaving?: boolean;
};

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
export default function AvatarCropPopup({
  imageSrc,
  onSave,
  onClose,
  isSaving = false,
}: AvatarCropPopupProps) {
  const { isClosing, requestClose } = usePopupTransition(onClose, isSaving);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  }, []);

  async function handleSave() {
    if (!croppedAreaPixels || isProcessing || isSaving) return;
    setIsProcessing(true);
    try {
      const blob = await getCroppedBlob(imageSrc, croppedAreaPixels);
      await onSave(blob);
    } finally {
      setIsProcessing(false);
    }
  }

  const busy = isProcessing || isSaving;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50",
        "flex items-center justify-center",
        "bg-black/70 p-4",
      )}
      data-popup-overlay
      data-popup-closing={isClosing || undefined}
      onClick={busy ? undefined : requestClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Crop foto profil"
        className={cn(
          "flex flex-col gap-[16px]",
          "w-full max-w-[460px]",
          "rounded-[20px] bg-white",
          "px-[20px] py-[24px] sm:px-[32px] sm:py-[32px]",
        )}
        data-popup-panel
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={cn("flex items-center justify-between")}>
          <h2
            className={cn(
              "font-calistoga text-[18px] text-black sm:text-[20px]",
            )}
          >
            Sesuaikan Foto Profil
          </h2>
          <button
            type="button"
            onClick={busy ? undefined : requestClose}
            disabled={busy}
            aria-label="Tutup"
            className={cn(
              "text-gray-500 hover:text-black",
              "text-[22px] leading-none",
              "disabled:opacity-40",
            )}
          >
            ×
          </button>
        </div>

        {/* Cropper area */}
        <div
          className={cn("relative h-[280px] w-full overflow-hidden rounded-[12px] bg-gray-100 sm:h-[340px]")}
        >
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        {/* Zoom slider */}
        <div className={cn("flex flex-col gap-[6px]")}>
          <label
            htmlFor="avatar-zoom"
            className={cn("text-[12px] font-semibold text-gray-700")}
          >
            Zoom
          </label>
          <input
            id="avatar-zoom"
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className={cn("w-full accent-[color:var(--color-lime)]")}
            aria-label="Zoom foto"
          />
        </div>

        {/* Action buttons */}
        <div className={cn("flex gap-[10px]")}>
          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className={cn(
              "flex-1 rounded-[8px] bg-(--color-lime)",
              "px-[16px] py-[10px]",
              "text-[14px] font-bold text-black",
              "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
              "transition-opacity",
            )}
          >
            {busy ? "Menyimpan..." : "Simpan Foto"}
          </button>
          <button
            type="button"
            onClick={busy ? undefined : requestClose}
            disabled={busy}
            className={cn(
              "rounded-[8px] border border-gray-300",
              "px-[16px] py-[10px]",
              "text-[14px] font-semibold text-gray-700",
              "cursor-pointer disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            Batal
          </button>
        </div>
      </section>
    </div>
  );
}
