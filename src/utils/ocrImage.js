// Keep upload payloads small enough for phone photographs without sacrificing small screenshots.
export const MAX_OCR_BYTES = 900_000;

function encode(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function makeOcrUpload(cropper) {
  if (!cropper) throw new Error("Crop is unavailable");
  for (const maxSide of [2800, 2200, 1600, 1200]) {
    const canvas = cropper.getCroppedCanvas({
      maxWidth: maxSide, maxHeight: maxSide, fillColor: "#fff",
      imageSmoothingEnabled: true, imageSmoothingQuality: "high",
    });
    if (!canvas?.width || !canvas?.height) throw new Error("Crop is empty");

    if (maxSide === 2800) {
      const png = await encode(canvas, "image/png");
      if (png?.size && png.size <= MAX_OCR_BYTES) return { blob: png, filename: "cropped_respawn.png" };
    }

    for (const quality of [0.92, 0.82, 0.72]) {
      const jpeg = await encode(canvas, "image/jpeg", quality);
      if (jpeg?.size && jpeg.size <= MAX_OCR_BYTES && jpeg.type === "image/jpeg") {
        return { blob: jpeg, filename: "cropped_respawn.jpg" };
      }
    }
  }
  throw new Error("Crop is too large to upload");
}
