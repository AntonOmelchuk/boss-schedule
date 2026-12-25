import allyLogo from "../../assets/ally-logo.webp";
import useTranslation from "../../hooks/useTranslation";

const LoaderWithLogo = ({ label }) => {
  const { t } = useTranslation();

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07090f]/95 backdrop-blur-md
        transition-opacity duration-500`}
      aria-live="polite"
      aria-busy={t.loading}
    >
      <div className="relative flex h-44 w-44 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full p-0.75 animate-[spin_6s_linear_infinite]"
          style={{
            background:
              "conic-gradient(from 0deg, #38bdf8, transparent 35%, #ef4444 65%, transparent 85%, #38bdf8)",
            WebkitMask:
              "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />

        <div
          className="absolute inset-3 rounded-full bg-gradient-to-tr from-sky-500/25 via-amber-200/10 to-rose-500/25
          blur-xl animate-pulse"
        />

        <div
          className="relative h-36 w-36 overflow-hidden rounded-full border border-white/15
            shadow-[0_0_40px_rgba(56,189,248,0.22),0_0_40px_rgba(239,68,68,0.22)]
            animate-[allyPulse_2.4s_ease-in-out_infinite]"
        >
          <img
            src={allyLogo}
            alt="The 3rd Side"
            className="h-full w-full object-cover scale-[1.03]"
          />
          <div
            className="pointer-events-none absolute -inset-full rotate-25 bg-gradient-to-r from-transparent
            via-white/20 to-transparent animate-[allySweep_2.8s_ease-in-out_infinite]"
          />
        </div>
      </div>

      <p className="mt-5 text-xs uppercase tracking-[0.28em] text-slate-300/90">
        {label || t.loading}
      </p>

      <style>{`
        @keyframes allyPulse {
          0%, 100% { transform: scale(0.98); }
          50% { transform: scale(1.03); }
        }
        @keyframes allySweep {
          0% { transform: translateX(-75%) rotate(25deg); }
          60%, 100% { transform: translateX(75%) rotate(25deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse,
          [style*="spin_6s"],
          [style*="allyPulse"],
          [style*="allySweep"] {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default LoaderWithLogo;
