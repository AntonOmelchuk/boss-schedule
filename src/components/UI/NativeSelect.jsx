import "./nativeSelect.css";

import { ChevronDown } from "lucide-react";
import { useId } from "react";

export default function NativeSelect({
  children, id, name, className = "", wrapperClassName = "", iconClassName = "text-slate-400", ...props
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <span className={`native-select ${wrapperClassName}`}>
      <select {...props} id={fieldId} name={name ?? fieldId} className={className}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" size={16} className={`native-select-chevron ${iconClassName}`} />
    </span>
  );
}
