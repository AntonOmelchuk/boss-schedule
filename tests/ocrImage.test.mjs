import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { makeOcrUpload, MAX_OCR_BYTES } from "../src/utils/ocrImage.js";

const mockCropper = (encode) => ({
  getCroppedCanvas: (options) => ({
    width: options.maxWidth,
    height: options.maxHeight,
    toBlob: (callback, type, quality) => callback(encode(options, type, quality)),
  }),
});

test("small screenshots keep lossless PNG", async () => {
  const blob = new Blob(["image"], { type: "image/png" });
  const result = await makeOcrUpload(mockCropper(() => blob));
  assert.equal(result.blob, blob);
  assert.equal(result.filename, "cropped_respawn.png");
});

test("large phone photos use JPEG and reduce crop size when needed", async () => {
  const result = await makeOcrUpload(mockCropper((opts, type, quality) => ({
    size: opts.maxWidth > 2200 || quality > 0.82 ? MAX_OCR_BYTES + 1 : 650000,
    type,
  })));
  assert.equal(result.blob.size, 650000);
  assert.equal(result.blob.type, "image/jpeg");
  assert.equal(result.filename, "cropped_respawn.jpg");
});

test("an empty or still oversized crop is rejected before upload", async () => {
  await assert.rejects(makeOcrUpload({ getCroppedCanvas: () => null }), /empty/);
  await assert.rejects(makeOcrUpload(mockCropper(() => ({ size: MAX_OCR_BYTES + 1 }))), /too large/);
});

test("camera capture stays separate from the ordinary gallery/file picker", () => {
  const source = readFileSync(new URL("../src/pages/AdminPage/components/UploadImageInput.jsx", import.meta.url), "utf8");
  assert.match(source, /ref=\{fileInput\} type="file" accept="image\/\*"/);
  assert.match(source, /ref=\{cameraInput\} type="file" accept="image\/\*" capture="environment"/);
  assert.equal((source.match(/capture="environment"/g) || []).length, 1);
});
