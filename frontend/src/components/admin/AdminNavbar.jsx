import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";
import toast from "react-hot-toast";

import { logout } from "../../services/authService.js";
import { logoutUser } from "../../redux/slices/authSlice.js";
import { clearCart } from "../../redux/slices/cartSlice.js";
import { clearWishlist } from "../../redux/slices/wishlistSlice.js";

const AdminNavbar = ({ setSidebarOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await logout();

      dispatch(logoutUser());
      dispatch(clearCart());
      dispatch(clearWishlist());

      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to logout."
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const adminName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
    "Administrator";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-white/10 bg-[#080F1D]/95 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl border border-white/10 bg-[#111A2E] p-2.5 text-slate-300 hover:text-yellow-400"
        >
          <Menu size={21} />
        </button>

        <div>
          <p className="text-xs text-slate-500">Welcome back,</p>
          <h2 className="text-sm font-bold text-white sm:text-base">
            {adminName}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Profile Dropdown */}
        <div
          className="relative"
          onMouseLeave={() => setDropdownOpen(false)}
        >
          <button
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] p-2 transition hover:border-yellow-400/30"
          >
            {user?.image ? (
              <img
                src={user.image}
                alt={adminName}
                className="h-9 w-9 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-yellow-400/10 text-yellow-400">
                <UserRound size={19} />
              </div>
            )}

            <ChevronDown
              size={16}
              className={`text-slate-400 transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-14 w-52 rounded-xl border border-white/10 bg-[#111A2E] p-2 shadow-2xl">
              <button
                onClick={() => {
                  setDropdownOpen(false);
                  navigate("/admin/settings");
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white"
              >
                <UserRound size={17} />
                Admin Settings
              </button>

              <button
                disabled={loggingOut}
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-400/10 disabled:opacity-50"
              >
                <LogOut size={17} />
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;