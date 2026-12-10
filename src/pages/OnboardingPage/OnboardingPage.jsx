import { Navigate, useNavigate } from "react-router-dom";

import ProfileIdentityForm from "../../components/FormControls/ProfileIdentityForm";
import useAuthStore from "../../store/useAuthStore";
import Header from "./components/Header";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  if (!user?.discord_id) return <Navigate to="/" replace />;

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-6">
        <Header />
        <ProfileIdentityForm
          key={user.discord_id}
          user={user}
          onSaved={() => navigate("/", { replace: true })}
        />
      </div>
    </div>
  );
}
