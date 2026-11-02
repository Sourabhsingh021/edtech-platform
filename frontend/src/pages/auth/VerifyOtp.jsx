import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

import AuthNavbar from "../../components/common/AuthNavbar";
import { signup } from "../../services/authService";

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Signup details received from the Signup page
  const signupData = location.state?.signupData;

  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      otp: "",
    },
  });

  // Don't allow users to access OTP verification directly
  if (!signupData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080F1D] px-5">
        <div className="text-center">
          <ShieldCheck size={45} className="mx-auto mb-4 text-yellow-400" />

          <h1 className="text-2xl font-bold text-white">
            Signup session not found
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Please start the registration process again.
          </p>

          <Link
            to="/signup"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            <ArrowLeft size={17} />
            Back to Signup
          </Link>
        </div>
      </div>
    );
  }

  const onSubmit = async (data) => {
    try {
      setIsSubmitting(true);

      // Combine signup details with the entered OTP
      const payload = {
        ...signupData,
        otp: data.otp,
      };

      await signup(payload);

      toast.success("Account created successfully!");

      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "OTP verification failed.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080F1D]">
      <AuthNavbar />

      <main className="flex min-h-[calc(100vh-73px)] items-center justify-center px-5 py-12 sm:px-8">
        <section className="w-full max-w-lg">

          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-yellow-400/20 bg-yellow-400/10">
              <ShieldCheck size={38} className="text-yellow-400" />
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              One last step
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Verify your email
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-400">
              We've sent a verification code to your email address.
              Enter the code below to complete your registration.
            </p>
          </div>

          {/* Email information */}
          <div className="mb-7 flex items-center gap-3 rounded-xl border border-white/10 bg-[#111D30] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10">
              <Mail size={20} className="text-yellow-400" />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-slate-400">
                Verification email sent to
              </p>

              <p className="truncate text-sm font-medium text-white">
                {signupData.email}
              </p>
            </div>
          </div>

          {/* OTP form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            <div>
              <label
                htmlFor="otp"
                className="mb-3 block text-sm font-medium text-slate-300"
              >
                Enter verification code
              </label>

              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                {...register("otp", {
                  required: "Verification code is required",
                  pattern: {
                    value: /^[0-9]{6}$/,
                    message: "Please enter a valid 6-digit OTP",
                  },
                })}
                className={`w-full rounded-xl border bg-[#111D30] px-4 py-5 text-center text-2xl font-bold tracking-[0.7em] text-white outline-none transition placeholder:text-slate-600 focus:border-yellow-400 focus:ring-2 focus:ring-yellow-400/10 ${
                  errors.otp ? "border-red-400" : "border-white/10"
                }`}
              />

              {errors.otp && (
                <p className="mt-2 text-center text-xs text-red-400">
                  {errors.otp.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-4 text-sm font-bold text-slate-950 shadow-lg shadow-yellow-400/10 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Verifying..." : "Verify & Create Account"}

              {!isSubmitting && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>

            <p className="text-center text-sm text-slate-400">
              Didn't receive the code? Check your spam folder.
            </p>

            <div className="text-center">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 text-sm font-medium text-yellow-400 transition hover:text-yellow-300"
              >
                <ArrowLeft size={16} />
                Back to Signup
              </Link>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default VerifyOTP;