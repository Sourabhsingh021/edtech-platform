
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  GraduationCap,
  Home,
} from "lucide-react";

const NotFound = () => {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080F1D] px-5 py-12 text-white">

      {/* Background decorations */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-2xl text-center">

        {/* Logo */}
        <Link
          to="/"
          className="mb-12 inline-flex items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400 text-slate-950">
            <GraduationCap size={28} />
          </div>

          <span className="text-2xl font-bold">
            Skill<span className="text-yellow-400">Bridge</span>
          </span>
        </Link>

        {/* 404 */}
        <div className="relative mb-6">
          <h1 className="text-[120px] font-black leading-none tracking-tighter text-yellow-400 sm:text-[180px]">
            404
          </h1>

          <div className="absolute inset-0 -z-10 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full bg-yellow-400/10 blur-3xl sm:h-64 sm:w-64" />
          </div>
        </div>

        {/* Icon */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-[#111A2E]">
          <Compass size={30} className="text-yellow-400" />
        </div>

        {/* Content */}
        <h2 className="text-2xl font-bold sm:text-3xl">
          Oops! Page Not Found
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-slate-400 sm:text-base">
          Looks like you've wandered off the learning path.
          The page you're looking for doesn't exist or may have
          been moved.
        </p>

        {/* Actions */}
        <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-yellow-300"
          >
            <Home size={18} />
            Back to Home
            <ArrowRight size={17} />
          </Link>

          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-semibold text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
          >
            <ArrowLeft size={18} />
            Go Back
          </button>
        </div>

        {/* Footer */}
        <p className="mt-14 text-xs text-slate-500">
          © {new Date().getFullYear()} SkillBridge. Keep learning, keep growing.
        </p>
      </div>
    </div>
  );
};

export default NotFound;
