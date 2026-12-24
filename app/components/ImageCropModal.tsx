"use client";

import { useState } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import Dialog from "./Dialog";
import {
  ERROR_BOX,
  LABEL,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "./formStyles";

interface ImageCropModalProps {
  image: string;
  onCropComplete: (croppedImage: string) => void;
  onClose: () => void;
}

export default function ImageCropModal({
  image,
  onCropComplete,
  onClose,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [failed, setFailed] = useState(false);

  const handleSave = async () => {
    if (!croppedArea) return;
    try {
      onCropComplete(await getCroppedImg(image, croppedArea));
    } catch (err) {
      console.error("Failed to crop the photo:", err);
      setFailed(true);
    }
  };

  return (
    <Dialog labelledBy="crop-heading" onClose={onClose}>
      <h2 id="crop-heading" className="p-6 text-xl font-bold tracking-tight">
        Position your photo
      </h2>
      <div className="relative h-72 bg-gray-100 sm:h-80">
        <Cropper
          image={image}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, areaPixels) => setCroppedArea(areaPixels)}
          mediaProps={{ onError: () => setFailed(true) }}
        />
      </div>
      <div className="p-6">
        <label htmlFor="photo-zoom" className={LABEL}>
          Zoom
        </label>
        <input
          id="photo-zoom"
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-rose-600"
        />
        {failed && (
          <p role="alert" className={`mt-4 ${ERROR_BOX}`}>
            We couldn&apos;t open this photo. Try a JPG or PNG.
          </p>
        )}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!croppedArea || failed}
            className={PRIMARY_BUTTON}
          >
            Save photo
          </button>
        </div>
      </div>
    </Dialog>
  );
}

async function getCroppedImg(
  imageSrc: string,
  pixelCrop: Area
): Promise<string> {
  const image = await createImage(imageSrc);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("No 2d context");
  }

  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        return;
      }
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
    }, "image/jpeg");
  });
}

function createImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.src = url;
  });
}
