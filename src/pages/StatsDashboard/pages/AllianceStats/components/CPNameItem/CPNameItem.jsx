import { Medal } from "lucide-react";

import { SORT, WINNER_ICONS } from "../../../../../../constants/general";

const CPNameItem = ({ cpName, index, viewMode, onOpen }) => {
  const icon = WINNER_ICONS[index];

  const numberWidth = index > 8 ? "w-8" : "w-5";

  const getItemStyles = (idx) => {
    const topStyles = [
      {
        font: "text-[16px] md:text-[18px] min-[1820px]:text-[21px] font-bold",
        color: "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.2)]",
      },
      {
        font: "text-[15px] md:text-[17px] min-[1820px]:text-[20px] font-bold",
        color: "text-slate-300",
      },
      {
        font: "text-[14px] md:text-[16px] min-[1820px]:text-[19px] font-bold",
        color: "text-amber-600/90",
      },
    ];

    return (
      topStyles[idx] || {
        font: "md:text-sm min-[1820px]:text-lg md:font-semibold",
        color: "text-white group-hover:text-amber-400",
      }
    );
  };

  const { font, color } = getItemStyles(index);

  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={`shrink-0 text-base min-[1820px]:text-lg font-mono font-bold text-slate-500 ${numberWidth}`}
      >
        {icon && viewMode !== SORT.PRIORITY
          ? <Medal aria-label={`#${index + 1}`} size={18} className={icon} /> : `#${index + 1}`}
      </span>
      <button type="button" aria-haspopup="dialog" onClick={() => onOpen(cpName)}
        className={`min-h-7 cursor-pointer text-left underline decoration-dotted decoration-slate-600
          underline-offset-4 transition hover:decoration-sky-300 wrap-anywhere ${font} ${color}`}>
        {cpName}
      </button>
    </div>
  );
};

export default CPNameItem;
