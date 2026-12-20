import { Navigate } from "react-router-dom";

import { canAccessAdmin } from "../constants/roles";
import useAuthStore from "../store/useAuthStore";

const AdminRouteGuard = ({ children, redirectTo = "/" }) => {
  const hasAccess = useAuthStore(canAccessAdmin);
  return hasAccess ? children : <Navigate to={redirectTo} replace />;
};

export default AdminRouteGuard;
