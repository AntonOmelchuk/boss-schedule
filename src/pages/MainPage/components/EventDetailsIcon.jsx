import EventIcon from "../../../components/EventIcon/EventIcon";
import useTranslation from "../../../hooks/useTranslation";

export default function EventDetailsIcon({ onClick, ...iconProps }) {
  const { language } = useTranslation();
  if (!onClick) return <EventIcon {...iconProps} />;
  const label = language === "ua" ? "Деталі події" : "Event details";
  return (
    <button type="button" aria-haspopup="dialog" aria-label={`${label}: ${iconProps.name}`}
      onClick={onClick}
      className="shrink-0 cursor-pointer rounded-2xl transition hover:brightness-125 hover:ring-2
        hover:ring-amber-400/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400
        motion-safe:hover:scale-105 motion-safe:active:scale-95">
      <EventIcon {...iconProps} />
    </button>
  );
}
