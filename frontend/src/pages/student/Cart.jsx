import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";

import CartItem from "../../components/cart/CartItem.jsx";
import CartSummary from "../../components/cart/CartSummary.jsx";

import {
  removeFromCart,
  selectCartItems,
  selectCartTotal,
} from "../../redux/slices/cartSlice.js";

const Cart = () => {
  const dispatch = useDispatch();

  const cartItems = useSelector(selectCartItems);
  const cartTotal = useSelector(selectCartTotal);

  const handleRemove = (courseId) => {
    dispatch(removeFromCart(courseId));
    toast.success("Course removed from cart");
  };

  return (
    <div className="space-y-8">

      {/* Header */}
      <section>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
            <ShoppingBag size={25} className="text-yellow-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              My Cart
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Review your selected courses before checkout.
            </p>
          </div>
        </div>
      </section>

      {/* Empty Cart */}
      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-6 py-16 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-yellow-400/10">
            <ShoppingBag size={36} className="text-yellow-400" />
          </div>

          <h2 className="mt-6 text-xl font-bold text-white">
            Your cart is empty
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
            You haven't added any courses yet. Explore our courses and
            find something that helps you grow.
          </p>

          <Link
            to="/student/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            <ArrowLeft size={18} />
            Browse Courses
          </Link>
        </div>
      ) : (
        <>
          {/* Cart Content */}
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-3">

            {/* Cart Items */}
            <div className="space-y-5 xl:col-span-2">

              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">
                  Selected Courses
                </h2>

                <span className="text-sm text-slate-400">
                  {cartItems.length}{" "}
                  {cartItems.length === 1 ? "Course" : "Courses"}
                </span>
              </div>

              {cartItems.map((course) => (
                <CartItem
                  key={course._id}
                  course={course}
                  onRemove={handleRemove}
                />
              ))}

              <Link
                to="/student/courses"
                className="inline-flex items-center gap-2 text-sm font-medium text-yellow-400 transition hover:text-yellow-300"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
            </div>

            {/* Cart Summary */}
            <div className="xl:sticky xl:top-28">
              <CartSummary
                cartItems={cartItems}
                total={cartTotal}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;