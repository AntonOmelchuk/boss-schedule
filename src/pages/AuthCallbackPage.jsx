import { TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Loader from "../components/UI/Loader";
import { consumeDiscordState, hasProfileIdentity } from "../constants/auth";
import { MARKETPLACE_ROUTE } from "../constants/routes";
import useTranslation from "../hooks/useTranslation";
import useAuthStore from "../store/useAuthStore";

const AuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { loginWithDiscord, isAuthenticating, authError } = useAuthStore();
  const hasTriggered = useRef(false);
  const [invalidState, setInvalidState] = useState(false);

  useEffect(() => {
    const code = searchParams.get("code");

    if (!code) return;

    if (!hasTriggered.current) {
      hasTriggered.current = true;
      const authContext = consumeDiscordState(searchParams.get("state"));
      if (!authContext) {
        setInvalidState(true);
        return;
      }

      loginWithDiscord(code)
        .then((user) => {
          if (!user) return;

          if (authContext === "marketplace") {
            navigate(MARKETPLACE_ROUTE, { replace: true });
          } else if (!hasProfileIdentity(user)) {
            navigate("/onboarding", { replace: true });
          } else {
            navigate("/", { replace: true });
          }
        })
        .catch(() => {});
    }
  }, [searchParams, loginWithDiscord, navigate]);

  const codeMissing = !searchParams.get("code");

  if (isAuthenticating) {
    return <Loader title={t.authenticating} />;
  }

  if ((authError || codeMissing || invalidState) && !isAuthenticating) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-slate-900 border border-red-500/30 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-xl">
          <span className="text-3xl"><TriangleAlert size="1em" className="inline" /></span>
          <h2 className="text-lg font-bold text-white">{t.authErrorTitle}</h2>
          <p className="text-xs text-red-400">
            {invalidState ? t.marketplace.loginExpired : authError ? t.profileIdentity.loginError : t.authCodeMissing}
          </p>
          <button
            onClick={() => navigate("/")}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold
              transition cursor-pointer"
          >
            {t.backToHome}
          </button>
        </div>
      </div>
    );
  }
};

export default AuthCallbackPage;
