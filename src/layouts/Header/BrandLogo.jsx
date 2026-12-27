import logo from "../../assets/ally-logo.webp";
import { isSharedDev } from "../../constants/deployment";

const BrandLogo = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex min-w-0 items-center gap-2 cursor-pointer hover:opacity-80 md:gap-3"
    >
      <div className="relative shrink-0">
        <img
          src={logo}
          alt="The 3rd Side logo"
          className="w-10 h-10 shrink-0 object-contain rounded-full filter drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]"
        />
        {isSharedDev && (
          <span className="absolute -bottom-1 inset-x-0 rounded bg-violet-600 text-white text-[10px] font-bold">
            DEV
          </span>
        )}
      </div>
      <div className="flex flex-col">
        <h1 className="text-sm text-amber-500 font-semibold tracking-wider uppercase">
          The 3rd Side
        </h1>
      </div>
    </button>
  );
};

export default BrandLogo;
