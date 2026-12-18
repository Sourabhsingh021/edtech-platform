import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  CreditCard,
  BookOpen,
  CheckCircle,
  User,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  clearCart,
  selectCartItems,
  selectCartTotal,
} from "../../redux/slices/cartSlice.js";

import {
  capturePayment,
  verifyPayment,
} from "../../services/paymentService.js";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);
  const { user } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const handlePayment = async () => {
    if (loading) return;

    if (!cartItems.length) {
      toast.error("Your cart is empty");
      navigate("/student/courses");
      return;
    }

    if (!window.Razorpay) {
      toast.error("Payment gateway is not loaded. Please refresh the page.");
      return;
    }

    try {
      setLoading(true);

      // Get course IDs from Redux cart.
      const courseIds = cartItems.map((course) => course._id);

      // Create Razorpay order through backend.
      const data = await capturePayment(courseIds);

      if (!data.success || !data.order?.id || !data.key) {
        throw new Error("Unable to create payment order");
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "SkillBridge",
        description: `Purchase of ${data.courses.length} course(s)`,
        order_id: data.order.id,

        prefill: {
          name: data.student?.name || "",
          email: data.student?.email || "",
        },

        theme: {
          color: "#FACC15",
        },

        handler: async function (response) {
          try {
            // Verify payment with backend.
            const verification = await verifyPayment(response);

            if (verification.success) {
              dispatch(clearCart());

              toast.success(
                "Payment successful! You are enrolled in your courses."
              );

              navigate("/student/my-learning", {
                replace: true,
              });
            } else {
              toast.error(
                verification.message || "Payment verification failed"
              );
            }
          } catch (error) {
            console.error("Payment verification error:", error);

            toast.error(
              "Payment received, but verification failed. Please contact support."
            );
          } finally {
            setLoading(false);
          }
        },

        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        toast.error(
          response.error?.description || "Payment failed. Please try again."
        );

        setLoading(false);
      });

      razorpayInstance.open();
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to initiate payment"
      );

      setLoading(false);
    }
  };

  // Empty cart state
  if (!cartItems.length) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#111A2E] px-6 text-center">
        <CreditCard size={45} className="text-yellow-400" />

        <h2 className="mt-5 text-xl font-bold text-white">
          Nothing to checkout
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Add some courses to your cart before proceeding to checkout.
        </p>

        <Link
          to="/student/courses"
          className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
        >
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* Header */}
      <section>
        <Link
          to="/student/cart"
          className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-yellow-400"
        >
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <h1 className="text-3xl font-bold text-white">
          Checkout
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Review your order and complete your purchase.
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">

        {/* Left Section */}
        <div className="space-y-6 lg:col-span-2">

          {/* Student Information */}
          <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/10">
                <User className="text-yellow-400" size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Student Information
                </h2>

                <p className="text-xs text-slate-400">
                  Your enrollment details
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">
                  Full Name
                </p>

                <p className="mt-1 font-medium text-white">
                  {[user?.firstName, user?.lastName]
                    .filter(Boolean)
                    .join(" ") || "Student"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Email Address
                </p>

                <p className="mt-1 break-all font-medium text-white">
                  {user?.email || "Not available"}
                </p>
              </div>
            </div>
          </section>

          {/* Selected Courses */}
          <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-white">
                  Order Items
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Courses selected for purchase
                </p>
              </div>

              <span className="rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-yellow-400">
                {cartItems.length} Courses
              </span>
            </div>

            <div className="space-y-5">
              {cartItems.map((course) => (
                <div
                  key={course._id}
                  className="flex flex-col gap-4 border-b border-white/10 pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#172A45] sm:w-32">
                    <img
                      src={course.thumbnail}
                      alt={course.courseName}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {course.courseName}
                      </h3>

                      <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                        <BookOpen size={14} />
                        {course.courseContent?.length || 0} Sections
                      </div>
                    </div>

                    <p className="shrink-0 font-bold text-yellow-400">
                      ₹{formatPrice(course.price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Payment Security */}
          <section className="flex gap-4 rounded-2xl border border-green-500/20 bg-green-500/5 p-5">
            <ShieldCheck
              size={25}
              className="shrink-0 text-green-400"
            />

            <div>
              <h3 className="font-semibold text-green-400">
                Secure Payment
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-400">
                Your payment is processed securely through Razorpay.
                Your courses will be added to My Learning after successful
                payment verification.
              </p>
            </div>
          </section>
        </div>

        {/* Right Section - Order Summary */}
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-6">

            <h2 className="text-xl font-bold text-white">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4">
              <div className="flex justify-between text-sm text-slate-400">
                <span>Courses</span>
                <span>{cartItems.length}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-400">
                <span>Subtotal</span>
                <span>₹{formatPrice(cartTotal)}</span>
              </div>

              <div className="flex justify-between text-sm text-slate-400">
                <span>Discount</span>
                <span>₹0</span>
              </div>

              <div className="border-t border-white/10 pt-5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-yellow-400">
                    ₹{formatPrice(cartTotal)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handlePayment}
              disabled={loading || cartItems.length === 0}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-4 font-bold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent" />
                  Processing...
                </>
              ) : (
                <>
                  <Lock size={18} />
                  Pay ₹{formatPrice(cartTotal)}
                </>
              )}
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
              <CheckCircle size={14} className="text-green-400" />
              Secure checkout powered by Razorpay
            </div>

            <p className="mt-4 text-center text-xs leading-5 text-slate-500">
              By proceeding, you agree to purchase the selected courses
              and access them through your SkillBridge account.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;