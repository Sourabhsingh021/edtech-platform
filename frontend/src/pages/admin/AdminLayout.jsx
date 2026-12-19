import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import AdminSidebar from "../../components/admin/AdminSidebar.jsx";
import AdminNavbar from "../../components/admin/AdminNavbar.jsx";

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  const location = useLocation();

  // Wait for session to be restored
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1D]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Redirect non-admins away
  if (user.accountType !== "admin") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#080F1D]">
      <AdminSidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <div className="min-h-screen lg:ml-72">
        <AdminNavbar setSidebarOpen={setSidebarOpen} />

        <main className="mx-auto max-w-[1600px] p-5 sm:p-7 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
