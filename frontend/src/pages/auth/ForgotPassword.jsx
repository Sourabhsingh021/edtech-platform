import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, KeyRound } from "lucide-react";
import toast from "react-hot-toast";
import { resetPasswordToken } from "../../services/authService.js";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    try {
      setLoading(true);

      const response = await resetPasswordToken(email.trim());

      toast.success(response.message || "Check your email for the reset link");
      setSubmitted(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to process your request"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1425] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111A2E] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
          <KeyRound className="text-yellow-400" size={27} />
        </div>

        <h1 className="text-2xl font-bold text-white">
          Forgot your password?
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-400">
          Enter your registered email address. We'll send you a link to reset
          your SkillBridge password.
        </p>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-white/10 bg-[#17243A] py-3 pl-12 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-yellow-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-yellow-400 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>
        ) : (
          <div className="mt-8 rounded-xl border border-green-400/20 bg-green-400/5 p-5">
            <Mail className="mb-3 text-green-400" size={25} />

            <h2 className="font-semibold text-white">
              Check your inbox
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              If an account exists with this email, a password reset link
              will be sent. Check your inbox and spam folder.
            </p>

            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-4 text-sm font-medium text-yellow-400 hover:text-yellow-300"
            >
              Try another email
            </button>
          </div>
        )}

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-400 transition hover:text-yellow-400"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;