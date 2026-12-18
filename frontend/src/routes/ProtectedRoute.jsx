  import { Navigate, Outlet, useLocation } from "react-router-dom";
  import { useSelector } from "react-redux";

  const ProtectedRoute = ({ allowedRoles }) => {
    const { user, isAuthenticated, isInitialized } = useSelector(
      (state) => state.auth,
    );

    const location = useLocation();

    // Wait until the initial session check is completed
    if (!isInitialized) {
      return (
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
        </div>
      );
    }

    // User is not logged in
    if (!isAuthenticated || !user) {
      return (
        <Navigate
          to="/login"
          replace
          state={{ from: location }}
        />
      );
    }

    // User is logged in but does not have the required role
    if (!allowedRoles.includes(user.accountType)) {
      return <Navigate to="/" replace />;
    }

    // User is authenticated and has the correct role
    return <Outlet />;
  };

  export default ProtectedRoute;