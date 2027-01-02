import "react-cropper/node_modules/cropperjs/dist/cropper.css";

import { RotateCcw, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Cropper from "react-cropper";

import Button from "../../../components/UI/Button";
import { BASE_URL } from "../../../constants/general";
import useTranslation from "../../../hooks/useTranslation";
import { cn } from "../../../utils/general";
import { makeOcrUpload } from "../../../utils/ocrImage";
import UploadImageInput from "./UploadImageInput";

const OCRImageUploader = ({
  onParsedResults,
  isProcessing,
  setIsProcessing,
}) => {
  const { t } = useTranslation();
  const [image, setImage] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const cropperRef = useRef(null);
  const processingRef = useRef(false);

  useEffect(() => () => {
    if (image) URL.revokeObjectURL(image);
  }, [image]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || processingRef.current) return;
    if (!file.size || (file.type && !file.type.startsWith("image/"))) {
      setError("ocrImageError");
      return;
    }
    setReady(false);
    setError("");
    setImage(URL.createObjectURL(file));
  };

  const handleProcessOcr = async () => {
    if (!ready || processingRef.current || !cropperRef.current?.cropper) return;
    processingRef.current = true;
    setIsProcessing(true);
    setError("");
    onParsedResults([]);

    try {
      const { blob, filename } = await makeOcrUpload(cropperRef.current.cropper);
      const formData = new FormData();
      formData.append("file", blob, filename);
      const response = await fetch(`${BASE_URL}/api/ocr/parse-respawn`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("OCR request failed");
      const result = await response.json();
      if (result.status !== "success") throw new Error("OCR recognition failed");
      if (!Array.isArray(result.data) && typeof result.data !== "string") {
        throw new Error("Invalid OCR response");
      }
      if (!result.data.length) setError("ocrNoResults");
      else onParsedResults(result.data);
    } catch {
      setError("ocrUploadError");
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
  };

  const rotate = (degrees) => cropperRef.current?.cropper?.rotate(degrees);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
      <h2 className="text-lg font-extrabold text-sky-400">
        📷 {t.respawnAdmin.ocrCardTitle}
      </h2>

      <UploadImageInput image={image} handleImageChange={handleImageChange} disabled={isProcessing} />

      {image && (
        <div className="flex flex-col gap-4">
          <div className="w-full h-[50dvh] min-h-64 max-h-96 rounded-xl overflow-hidden
            border border-slate-800 bg-slate-950 relative">
            <Cropper
              key={image}
              src={image}
              alt={t.respawnAdmin.ocrPreviewAlt}
              style={{ height: "100%", width: "100%" }}
              initialAspectRatio={NaN}
              guides={true}
              ref={cropperRef}
              viewMode={1}
              dragMode="move"
              movable={true}
              zoomable={true}
              rotatable={true}
              scalable={true}
              cropBoxMovable={true}
              cropBoxResizable={true}
              background={false}
              responsive={true}
              autoCropArea={0.9}
              ready={() => setReady(true)}
              onError={() => {
                setReady(false);
                setError("ocrImageError");
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button disabled={isProcessing || !ready} onClick={() => rotate(-90)}>
              <RotateCcw size={16} aria-hidden="true" /> {t.respawnAdmin.rotateLeft}
            </Button>
            <Button disabled={isProcessing || !ready} onClick={() => rotate(90)}>
              <RotateCw size={16} aria-hidden="true" /> {t.respawnAdmin.rotateRight}
            </Button>
          </div>

          <button
            type="button"
            onClick={handleProcessOcr}
            disabled={isProcessing || !ready}
            className={cn(
              "w-full py-3 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl",
              "transition shadow-lg shadow-sky-500/10 cursor-pointer disabled:opacity-50",
            )}
          >
            {isProcessing
              ? t.respawnAdmin.ocrProcessing
              : t.respawnAdmin.cropConfirmBtn}
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-rose-300">{t.respawnAdmin[error]}</p>}
    </div>
  );
};

export default OCRImageUploader;
