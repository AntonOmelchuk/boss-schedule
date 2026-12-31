import { Camera, FolderOpen } from "lucide-react";
import { useRef } from "react";

import Button from "../../../components/UI/Button";
import useTranslation from "../../../hooks/useTranslation";

const UploadImageInput = ({ image, handleImageChange, disabled = false }) => {
  const { t } = useTranslation();
  const fileInput = useRef(null);
  const cameraInput = useRef(null);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => fileInput.current.click()} disabled={disabled}>
          <FolderOpen size={16} aria-hidden="true" /> {t.respawnAdmin.selectFileBtn}
        </Button>
        <Button onClick={() => cameraInput.current.click()} disabled={disabled}
          className="border-sky-500/40 text-sky-300">
          <Camera size={16} aria-hidden="true" /> {t.respawnAdmin.takePhotoBtn}
        </Button>
        <span className="text-xs text-slate-400">
          {image ? t.respawnAdmin.fileSelected : t.respawnAdmin.fileNotSelected}
        </span>
      </div>
      <p className="text-xs text-slate-400">{t.respawnAdmin.photoHint}</p>
      <input ref={fileInput} type="file" accept="image/*"
        onChange={handleImageChange} disabled={disabled} hidden />
      <input ref={cameraInput} type="file" accept="image/*" capture="environment"
        onChange={handleImageChange} disabled={disabled} hidden />
    </div>
  );
};

export default UploadImageInput;
