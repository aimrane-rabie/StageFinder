import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { PageLoader } from "../ui/Spinner.jsx";

const roleHome = (role) => (role === "student" ? "/student/dashboard" : "/company/dashboard");

export const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader label="Restoring your session" />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  return <Outlet />;
};

export const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader label="Loading" />;
  }

  if (user) {
    const destination = location.state?.from || roleHome(user.role);
    return <Navigate to={destination} replace />;
  }

  return children;
};

export { roleHome };
