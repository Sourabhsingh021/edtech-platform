import { Link } from "react-router-dom";
import { ShoppingCart, ArrowRight } from "lucide-react";

const CartSummary = ({ cartItems, total }) => {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-6">

      <h2 className="text-xl font-bold text-white">
        Order Summary
      </h2>

      <div className="mt-6 space-y-4">
        <div className="flex justify-between text-sm text-slate-400">
          <span>Total Courses</span>
          <span>{cartItems.length}</span>
        </div>

        <div className="flex justify-between text-sm text-slate-400">
          <span>Subtotal</span>
          <span>₹{total.toLocaleString("en-IN")}</span>
        </div>

        <div className="border-t border-white/10 pt-4">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">
              Total Amount
            </span>

            <span className="text-2xl font-bold text-yellow-400">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      <Link
        to="/student/checkout"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-yellow-300"
      >
        <ShoppingCart size={18} />
        Proceed to Checkout
        <ArrowRight size={18} />
      </Link>

      <p className="mt-4 text-center text-xs text-slate-500">
        Secure checkout with Razorpay
      </p>
    </div>
  );
};

export default CartSummary;