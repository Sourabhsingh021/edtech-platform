import { GraduationCap, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const AuthNavbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  const isLoginPage = pathname === "/login";

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#080F1D]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-slate-950">
            <GraduationCap size={24} strokeWidth={2.5} />
          </div>

          <span className="text-xl font-bold tracking-tight text-white">
            Skill<span className="text-yellow-400">Bridge</span>
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            className="text-sm text-slate-300 transition hover:text-yellow-400"
          >
            Home
          </Link>

          <Link
            to="/catalog"
            className="text-sm text-slate-300 transition hover:text-yellow-400"
          >
            Catalog
          </Link>

          <Link
            to="/about"
            className="text-sm text-slate-300 transition hover:text-yellow-400"
          >
            About
          </Link>

          <Link
            to="/contact"
            className="text-sm text-slate-300 transition hover:text-yellow-400"
          >
            Contact
          </Link>

          <Link
            to={isLoginPage ? "/signup" : "/login"}
            className="rounded-lg bg-yellow-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            {isLoginPage ? "Sign Up" : "Log In"}
          </Link>
        </div>

        <button
          type="button"
          className="text-white md:hidden"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="absolute left-0 top-full flex w-full flex-col gap-4 border-t border-white/10 bg-[#080F1D] px-6 py-5 md:hidden">
          <Link onClick={() => setIsMenuOpen(false)} to="/" className="text-slate-300">
            Home
          </Link>
          <Link onClick={() => setIsMenuOpen(false)} to="/catalog" className="text-slate-300">
            Catalog
          </Link>
          <Link onClick={() => setIsMenuOpen(false)} to="/about" className="text-slate-300">
            About
          </Link>
          <Link onClick={() => setIsMenuOpen(false)} to="/contact" className="text-slate-300">
            Contact
          </Link>
          <Link
            onClick={() => setIsMenuOpen(false)}
            to={isLoginPage ? "/signup" : "/login"}
            className="rounded-lg bg-yellow-400 px-4 py-3 text-center font-semibold text-slate-950"
          >
            {isLoginPage ? "Sign Up" : "Log In"}
          </Link>
        </div>
      )}
    </header>
  );
};

export default AuthNavbar;