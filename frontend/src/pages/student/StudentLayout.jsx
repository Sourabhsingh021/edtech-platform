import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Compass,
  Heart,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  ChevronDown,
  ShoppingCart,
} from "lucide-react";

import toast from "react-hot-toast";
import api from "../../services/api";
import { logoutUser } from "../../redux/slices/authSlice";
import { clearCart, selectCartCount } from "../../redux/slices/cartSlice";

const navigation = [
  { name: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
  { name: "My Learning", path: "/student/my-learning", icon: BookOpen },
  { name: "Browse Courses", path: "/student/courses", icon: Compass },
  { name: "Wishlist", path: "/student/wishlist", icon: Heart },
];

const StudentLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const cartCount = useSelector(selectCartCount);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = [user?.firstName, user?.lastName]
    .filter(Boolean)
    .join(" ");

  const initials = [user?.firstName?.[0], user?.lastName?.[0]]
    .filter(Boolean)
    .join("")
    .toUpperCase();

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await api.post("/logout");
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error("Logout request failed. Clearing local session.");
    } finally {
      dispatch(logoutUser());
      dispatch(clearCart());
      navigate("/login", { replace: true });
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-[#080F1D] text-white">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-[#111A2E] transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <Link to="/student/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400 text-slate-950">
              <GraduationCap size={27} />
            </div>

            <span className="text-xl font-bold">
              Skill<span className="text-yellow-400">Bridge</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-5 py-8">
          <p className="mb-5 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Student Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-yellow-400 text-slate-950"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={20} />
                {name}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Sidebar bottom */}
        <div className="border-t border-slate-800 p-5">
          <NavLink
            to="/student/settings"
            onClick={closeSidebar}
            className={({ isActive }) =>
              `mb-2 flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-yellow-400 text-slate-950"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Settings size={20} />
            Settings
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            <LogOut size={20} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-h-screen lg:ml-72">

        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-[#080F1D]/95 px-5 backdrop-blur-md sm:px-8">

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                Student Workspace
              </h1>

              <p className="hidden text-xs text-slate-500 sm:block">
                Learn, grow, and track your progress
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">

            {/* Cart Icon */}
            <Link
              to="/student/cart"
              aria-label={`Shopping cart with ${cartCount} courses`}
              className="relative rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-yellow-400"
            >
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow-400 px-1 text-[10px] font-bold text-slate-950">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Notifications */}
            <button
              type="button"
              aria-label="Notifications"
              className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <Bell size={21} />
            </button>

            {/* Profile dropdown */}
            <div className="relative border-l border-slate-800 pl-3 sm:pl-4">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-slate-800"
                aria-expanded={profileOpen}
              >
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold">
                    {fullName || "Student"}
                  </p>

                  <p className="text-xs capitalize text-slate-400">
                    {user?.accountType}
                  </p>
                </div>

                {user?.image ? (
                  <img
                    src={user.image}
                    alt="Profile"
                    className="h-11 w-11 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-400 font-bold text-slate-950">
                    {initials || "ST"}
                  </div>
                )}

                <ChevronDown size={16} className="text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-52 rounded-xl border border-slate-800 bg-[#111A2E] p-2 shadow-xl">
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Individual page renders here */}
        <main className="px-5 py-8 sm:px-8 lg:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;