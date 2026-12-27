import { MapPin } from "lucide-react";

import useTranslation from "../../hooks/useTranslation";

const LocationTitle = ({ location }) => {
  const { t } = useTranslation();

  return (
    <p className="mt-2 flex gap-1.5 text-sm text-slate-200">
      <MapPin
        size={16}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-emerald-400"
      />
      <span className="whitespace-pre-line wrap-anywhere">
        <span className="font-semibold text-emerald-300">
          {t.admin.holdings.location}
        </span>
        {" · "}
        {location}
      </span>
    </p>
  );
};

export default LocationTitle;
