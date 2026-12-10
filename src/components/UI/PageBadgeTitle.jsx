const PageBadgeTitle = ({ badgeText, title, subTitle, bgColor, action }) => {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`px-2.5 md:py-1.5 rounded-md text-[10px] lg:text-base font-black uppercase tracking-wider
              text-white shadow-sm shadow-red-900/50 ${bgColor}`}
          >
            {badgeText}
          </span>
          <h1 className="sm:text-2xl md:text-3xl font-black text-slate-100 tracking-tight">
            {title}
          </h1>
        </div>
        {action}
      </div>
      <p className={`${action ? "max-md:mt-1" : "max-md:mt-4"} text-sm md:text-base text-slate-400`}>
        {subTitle}
      </p>
    </div>
  );
};

export default PageBadgeTitle;
