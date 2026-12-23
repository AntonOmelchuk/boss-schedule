/* eslint-disable max-len */
import { Castle, Flag, Hourglass, Landmark, Shield, Skull, Sword, Swords, Trophy } from "lucide-react";
import { useState } from "react";

import clanIcon from "../../assets/clan-pvp-icon.webp";
import { EVENT_TYPES } from "../../constants/general";
import { holdingArtwork } from "../../utils/holdingIcons";

const symbols = {
  [EVENT_TYPES.MTB_FULL]: Swords,
  [EVENT_TYPES.CTB_FULL]: Flag,
  [EVENT_TYPES.EBC_FULL]: Trophy,
  [EVENT_TYPES.DM_FULL]: Skull,
  "Clan PVP": Swords,
};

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

    const SymbolIcon = Object.hasOwn(symbols, name) ? symbols[name] : null;
    if (SymbolIcon) return <SymbolIcon size="66%" className="text-amber-300" />;
    if (icon && icon.length > 3) {
      return (
        <img
          src={icon}
          className="rounded-xl h-full w-full object-cover"
          alt={name || "event"}
        />
      );
    }
    const Fallback = category === "siege" ? Castle : category === "ch" ? Landmark : icon ? Swords : Hourglass;
    return <Fallback size="65%" />;
  };

  const artwork = name === "Clan PVP"
    ? { src: clanIcon, scale: 1 }
    : holdingArtwork(name, category, icon);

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
