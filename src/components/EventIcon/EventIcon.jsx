/* eslint-disable max-len */
import { Shield, Sword } from "lucide-react";
import { useState } from "react";

import { EVENT_TYPES } from "../../constants/general";
import { holdingArtwork } from "../../utils/holdingIcons";

const HoldingArtwork = ({ src, scale, fallback }) => {
  const [failed, setFailed] = useState(false);

  if (failed) return fallback;

  return (
    <span className="block h-full w-full overflow-hidden rounded-[inherit]">
      <img
        src={src}
        alt=""
        className="block h-full w-full object-cover"
        style={{ transform: `scale(${scale})` }}
        onError={() => setFailed(true)}
      />
    </span>
  );
};

const EventIcon = ({
  size,
  icon,
  name,
  category,
  relation,
  bossColor,
  className = "w-14 h-14 md:w-20 md:h-20 text-3xl rounded-2xl border flex items-center justify-center shrink-0 shadow-inner bg-black/50",
}) => {
  const isDefense = relation === "alliance";
  const isAttack = relation === "enemy";

  const bgColor = () => {
    if (
      name === EVENT_TYPES.MTB_FULL ||
      name === EVENT_TYPES.EBC_FULL ||
      name === EVENT_TYPES.CTB_FULL ||
      name === EVENT_TYPES.DM_FULL
    ) {
      return "";
    }

    return bossColor;
  };

  const renderIconContent = () => {
    if (isDefense) {
      return (
        <Shield
          className="transition-transform duration-300 group-hover:scale-110"
          style={{ color: bossColor }}
          size="80%"
        />
      );
    }

    if (isAttack) {
      return (
        <Sword
          className="transition-transform duration-300 group-hover:scale-110"
          style={{ color: bossColor }}
          size="80%"
        />
      );
    }

    if (icon) {
      return icon.length <= 3 ? (
        icon
      ) : (
        <img
          src={icon}
          className="rounded-xl h-full w-full object-cover"
          alt={name || "event"}
        />
      );
    }
    return "⏳";
  };

  const artwork = holdingArtwork(name, category, icon);

  return (
    <div
      className={className}
      style={{
        border: `2px solid ${bgColor()}`,
        backgroundColor: `${bgColor()}22`,
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {artwork ? (
        <HoldingArtwork key={artwork.src} {...artwork} fallback={renderIconContent()} />
      ) : renderIconContent()}
    </div>
  );
};

export default EventIcon;
