import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthNavbar from "../../components/common/AuthNavbar";
import { loginUser } from "../../redux/slices/authSlice";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      const user = await dispatch(loginUser(data)).unwrap();

      toast.success("Welcome back!");

      if (user.accountType === "instructor") {
        navigate("/instructor/profile", { replace: true });
      } else if (user.accountType === "student") {
        navigate("/student/dashboard", { replace: true });
      } else if (user.accountType === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Unable to login. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-[#111D30] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 ${
      errors[field] ? "border-red-400" : "border-white/10"
    }`;

  return (
    <div className="min-h-screen bg-[#080F1D]">
      <AuthNavbar />

      <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-16">
        {/* Login Form */}
        <section className="mx-auto w-full max-w-xl">
          <div className="mb-9">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              Welcome back to SkillBridge
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Welcome back!
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
              Continue your learning journey and pick up right where you left
              off.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  {...register("email", {
                    required: "Email address is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  className={inputClass("email")}
                />
              </div>

              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-yellow-400 transition hover:text-yellow-300"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password", {
                    required: "Password is required",
                  })}
                  className={`${inputClass("password")} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-yellow-400/10 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Signing in..." : "Sign In"}

              {!isSubmitting && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            <p className="text-center text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-yellow-400 transition hover:text-yellow-300"
              >
                Create an account
              </Link>
            </p>
          </form>
        </section>

        {/* Right Visual Panel */}
        <aside className="relative hidden min-h-155 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#14243B] via-[#101B2E] to-[#17243A] p-10 lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-yellow-400/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative z-10 max-w-md">
            <div className="mb-10 flex items-center justify-center">
              <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-yellow-400/20 bg-yellow-400/5">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/10 bg-[#17263D] shadow-2xl">
                  <GraduationCap
                    size={100}
                    strokeWidth={1.2}
                    className="text-yellow-400"
                  />
                </div>

                <div className="absolute -right-3 top-10 rounded-2xl border border-white/10 bg-[#202F46] p-4 shadow-xl">
                  <BookOpen size={27} className="text-yellow-400" />
                </div>

                <div className="absolute -bottom-2 left-0 rounded-2xl border border-white/10 bg-[#202F46] p-4 shadow-xl">
                  <Users size={27} className="text-blue-300" />
                </div>

                <div className="absolute -left-5 top-12 rounded-xl border border-white/10 bg-[#202F46] p-3 shadow-xl">
                  <Sparkles size={22} className="text-yellow-300" />
                </div>
              </div>
            </div>

            <div className="text-center">
              <h2 className="text-3xl font-bold leading-tight text-white">
                Your next chapter
                <br />
                <span className="text-yellow-400">starts here.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-slate-400">
                Access your courses, track your progress, and keep building the
                skills that move your career forward.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-bold text-yellow-400">Learn</p>
                <p className="mt-1 text-xs text-slate-400">
                  Something new every day
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-bold text-yellow-400">Achieve</p>
                <p className="mt-1 text-xs text-slate-400">
                  Turn skills into success
                </p>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default Login;
