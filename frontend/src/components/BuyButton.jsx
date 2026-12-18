import { useState } from "react";
import toast from "react-hot-toast";
import {
  capturePayment,
  verifyPayment,
} from "../services/paymentService";

const BuyNowButton = ({ courseId }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    try {
      setLoading(true);

      // 1. Create Razorpay order
      const data = await capturePayment(courseId);

      if (!window.Razorpay) {
        throw new Error("Razorpay Checkout script is not loaded");
      }

      // 2. Configure Razorpay Checkout
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "SkillBridge",
        description: data.course.name,
        order_id: data.order.id,

        handler: async function (response) {
          try {
            // 3. Verify payment on backend
            const verification = await verifyPayment(response);

            if (verification.success) {
              toast.success(
                "Payment successful! You are enrolled in the course.",
              );
            } else {
              toast.error("Payment verification failed. Please contact support.");
            }
          } catch (error) {
            console.error("Payment verification error:", error);

            toast.error(
              "Payment was received, but verification failed. Please contact support.",
            );
          } finally {
            setLoading(false);
          }
        },

        prefill: {
          name: "",
          email: "",
          contact: "",
        },

        theme: {
          color: "#FACC15",
        },

        modal: {
          ondismiss: function () {
            console.log("Payment window closed");
            setLoading(false);
          },
        },
      };

      // 4. Open Razorpay Checkout
      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", function (response) {
        console.error("Payment failed:", response.error);

        toast.error("Payment failed. Please try again.");
        setLoading(false);
      });

      razorpayInstance.open();
    } catch (error) {
      console.error("Payment error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to initiate payment",
      );

      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Processing..." : "Buy Now"}
    </button>
  );
};

export default BuyNowButton;