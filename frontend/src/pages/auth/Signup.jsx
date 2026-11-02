import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  Phone,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthNavbar from "../../components/common/AuthNavbar.jsx";
import { sendOTP } from "../../services/authService";

const Signup = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      contactNumber: "",
      password: "",
      confirmPassword: "",
      accountType: "student",
    },
  });

  const accountType = watch("accountType");

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      await sendOTP(data.email);

      // Keep signup data in navigation state until OTP verification.
      navigate("/verify-otp", {
        state: {
          signupData: data,
        },
      });

      toast.success("Verification code sent to your email!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to send verification code.",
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
        {/* Signup form */}
        <section className="mx-auto w-full max-w-xl">
          <div className="mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              Start your learning journey
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Create your account
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400 sm:text-base">
              Learn new skills, build your future, and connect with a community
              of learners.
            </p>
          </div>

          {/* Account type selector */}
          <div className="mb-7">
            <p className="mb-3 text-sm font-medium text-slate-300">
              I want to join as
            </p>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#111D30] p-1.5">
              <button
                type="button"
                onClick={() =>
                  setValue("accountType", "student", {
                    shouldValidate: true,
                  })
                }
                className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  accountType === "student"
                    ? "bg-yellow-400 text-slate-950 shadow-lg shadow-yellow-400/10"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <GraduationCap size={18} />
                Student
              </button>

              <button
                type="button"
                onClick={() =>
                  setValue("accountType", "instructor", {
                    shouldValidate: true,
                  })
                }
                className={`flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  accountType === "instructor"
                    ? "bg-yellow-400 text-slate-950 shadow-lg shadow-yellow-400/10"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Users size={17} />
                Instructor
              </button>
            </div>

            <input type="hidden" {...register("accountType")} />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* First and last name */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  First name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    {...register("firstName", {
                      required: "First name is required",
                      minLength: {
                        value: 2,
                        message: "At least 2 characters required",
                      },
                    })}
                    placeholder="John"
                    className={inputClass("firstName")}
                  />
                </div>

                {errors.firstName && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Last name
                </label>

                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    {...register("lastName", {
                      required: "Last name is required",
                      minLength: {
                        value: 2,
                        message: "At least 2 characters required",
                      },
                    })}
                    placeholder="Doe"
                    className={inputClass("lastName")}
                  />
                </div>

                {errors.lastName && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  placeholder="you@example.com"
                  className={inputClass("email")}
                />
              </div>

              {errors.email && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Phone number */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Phone number
              </label>

              <div className="relative">
                <Phone
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="tel"
                  {...register("contactNumber", {
                    required: "Phone number is required",
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: "Enter a valid 10-digit phone number",
                    },
                  })}
                  placeholder="9876543210"
                  className={inputClass("contactNumber")}
                />
              </div>

              <p className="mt-1.5 text-xs text-slate-500">
                Enter your 10-digit mobile number.
              </p>

              {errors.contactNumber && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.contactNumber.message}
                </p>
              )}
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Create password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must contain at least 8 characters",
                      },
                    })}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass("password")} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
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

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Confirm password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    {...register("confirmPassword", {
                      required: "Please confirm your password",
                      validate: (value) =>
                        value === getValues("password") ||
                        "Passwords do not match",
                    })}
                    placeholder="Re-enter password"
                    className={`${inputClass("confirmPassword")} pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-yellow-400/10 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending verification code..." : "Create Account"}

              {!isSubmitting && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            <p className="text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-yellow-400 hover:text-yellow-300"
              >
                Log in
              </Link>
            </p>
          </form>
        </section>

        {/* Right-side visual panel */}
        <aside className="relative hidden min-h-155 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-[#14243B] via-[#101B2E] to-[#17243A] p-10 lg:flex">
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
                Learn today.
                <br />
                <span className="text-yellow-400">Lead tomorrow.</span>
              </h2>

              <p className="mx-auto mt-5 max-w-sm text-sm leading-7 text-slate-400">
                Discover courses, learn from experienced instructors, and turn
                your knowledge into real-world skills.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-bold text-yellow-400">Learn</p>
                <p className="mt-1 text-xs text-slate-400">At your own pace</p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-2xl font-bold text-yellow-400">Grow</p>
                <p className="mt-1 text-xs text-slate-400">Build your future</p>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};

export default Signup;
