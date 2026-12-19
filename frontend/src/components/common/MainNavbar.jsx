import { useState } from "react";
import {
  GraduationCap,
  Menu,
  X,
  ChevronDown,
  LogOut,
  BookOpen,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import { logout } from "../../services/authService";
import { logoutUser } from "../../redux/slices/authSlice";

const MainNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth
  );

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Courses", path: "/catalog" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  const handleLogout = async () => {
    try {
      await logout();

      dispatch(logoutUser());

      setIsProfileOpen(false);
      setIsMenuOpen(false);

      navigate("/");
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout failed:", error);
      toast.error(error.response?.data?.message || "Logout failed");
    }
  };

  // Role-based dashboard configuration
  const getDashboardConfig = () => {
    switch (user?.accountType) {
      case "admin":
        return {
          path: "/admin/dashboard",
          label: "Admin Dashboard",
          icon: <ShieldCheck size={17} />,
        };

      case "instructor":
        return {
          path: "/instructor/dashboard",
          label: "Instructor Dashboard",
          icon: <LayoutDashboard size={17} />,
        };

      case "student":
        return {
          path: "/student",
          label: "My Learning",
          icon: <BookOpen size={17} />,
        };

      default:
        return null;
    }
  };

  const dashboardConfig = getDashboardConfig();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#080F1D]/95 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-slate-950">
            <GraduationCap size={25} strokeWidth={2.5} />
          </div>

          <span className="text-xl font-bold tracking-tight text-white">
            Skill<span className="text-yellow-400">Bridge</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className="text-sm font-medium text-slate-400 transition hover:text-yellow-400"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {!isInitialized ? null : isAuthenticated && user ? (
            <div
              className="relative"
              onMouseLeave={() => setIsProfileOpen(false)}
            >
              <button
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-white/5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-400 font-bold text-slate-950">
                  {user.firstName?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div className="text-left">
                  <p className="text-sm font-semibold text-white">
                    {user.firstName}
                  </p>

                  <p className="text-xs capitalize text-slate-400">
                    {user.accountType}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition ${
                    isProfileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Profile Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 top-14 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#111C2E] py-2 shadow-xl">
                  {dashboardConfig && (
                    <Link
                      to={dashboardConfig.path}
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-yellow-400"
                    >
                      {dashboardConfig.icon}
                      {dashboardConfig.label}
                    </Link>
                  )}

                  <div className="my-1 border-t border-white/10" />

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-white/5"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition hover:text-yellow-400"
              >
                Log In
              </Link>

              <Link
                to="/signup"
                className="rounded-lg bg-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-yellow-300"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="text-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="border-t border-white/10 bg-[#080F1D] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className="text-sm font-medium text-slate-300 hover:text-yellow-400"
              >
                {link.name}
              </Link>
            ))}

            <div className="mt-2 border-t border-white/10 pt-4">
              {!isInitialized ? null : isAuthenticated && user ? (
                <div className="flex flex-col gap-4">
                  {/* User Information */}
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-400 font-bold text-slate-950">
                      {user.firstName?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div>
                      <p className="font-semibold text-white">
                        {user.firstName}
                      </p>

                      <p className="text-xs capitalize text-slate-400">
                        {user.accountType}
                      </p>
                    </div>
                  </div>

                  {/* Role-Based Dashboard Link */}
                  {dashboardConfig && (
                    <Link
                      to={dashboardConfig.path}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center gap-2 text-sm text-slate-300 hover:text-yellow-400"
                    >
                      {dashboardConfig.icon}
                      {dashboardConfig.label}
                    </Link>
                  )}

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-left text-sm text-red-400"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-lg border border-white/10 py-3 text-center text-sm font-semibold text-white"
                  >
                    Log In
                  </Link>

                  <Link
                    to="/signup"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-lg bg-yellow-400 py-3 text-center text-sm font-bold text-slate-950"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default MainNavbar;