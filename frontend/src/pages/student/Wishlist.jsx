import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingCart,
  Trash2,
  BookOpen,
  GraduationCap,
  Users,
  Star,
  ArrowRight,
  HeartOff,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  removeFromWishlist,
  clearWishlist,
  selectWishlistItems,
} from "../../redux/slices/wishlistSlice.js";

import {
  addToCart,
  selectCartItems,
} from "../../redux/slices/cartSlice.js";

const Wishlist = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const wishlistItems = useSelector(selectWishlistItems);
  const cartItems = useSelector(selectCartItems);

  // Remove course from wishlist
  const handleRemove = (courseId) => {
    dispatch(removeFromWishlist(courseId));
    toast.success("Course removed from wishlist");
  };

  // Add course to cart
  const handleAddToCart = (course) => {
    const alreadyInCart = cartItems.some(
      (item) => item._id === course._id
    );

    if (alreadyInCart) {
      toast.error("Course is already in your cart");
      return;
    }

    dispatch(addToCart(course));
    toast.success("Course added to cart!");
  };

  // Clear entire wishlist
  const handleClearWishlist = () => {
    if (wishlistItems.length === 0) return;

    dispatch(clearWishlist());
    toast.success("Wishlist cleared");
  };

  // Calculate total wishlist value
  const totalValue = wishlistItems.reduce(
    (total, course) => total + Number(course.price || 0),
    0
  );

  return (
    <div className="space-y-8">

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-[#172A45] via-[#14243B] to-[#111A2E] p-7 sm:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-red-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-xs font-medium text-red-400">
              <Heart size={14} className="fill-red-400" />
              Your favorite courses
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              My <span className="text-yellow-400">Wishlist</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Keep track of courses you're interested in and start learning
              whenever you're ready.
            </p>
          </div>

          <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-full border border-red-400/20 bg-red-400/5 md:flex">
            <Heart
              size={70}
              strokeWidth={1.2}
              className="text-red-400"
            />
          </div>
        </div>
      </section>

      {/* Wishlist Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-400/10">
              <Heart size={21} className="text-red-400" />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Saved Courses
              </p>
              <h3 className="mt-1 text-2xl font-bold text-white">
                {wishlistItems.length}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10">
              <BookOpen size={21} className="text-yellow-400" />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Total Course Value
              </p>
              <h3 className="mt-1 text-2xl font-bold text-white">
                ₹{totalValue.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* Wishlist Heading */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">
              Saved Courses
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {wishlistItems.length} courses in your wishlist
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              onClick={handleClearWishlist}
              className="flex items-center gap-2 self-start rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-400/20 sm:self-auto"
            >
              <Trash2 size={16} />
              Clear Wishlist
            </button>
          )}
        </div>

        {/* Empty Wishlist */}
        {wishlistItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-400/10">
              <HeartOff size={35} className="text-red-400" />
            </div>

            <h3 className="mt-6 text-xl font-bold text-white">
              Your wishlist is empty
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You haven't saved any courses yet. Explore our courses
              and add your favorites to your wishlist.
            </p>

            <button
              onClick={() => navigate("/student/courses")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300"
            >
              Explore Courses
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          /* Wishlist Course Cards */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {wishlistItems.map((course) => {
              const alreadyInCart = cartItems.some(
                (item) => item._id === course._id
              );

              return (
                <div
                  key={course._id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E] transition duration-300 hover:-translate-y-1 hover:border-yellow-400/30 hover:shadow-xl hover:shadow-black/20"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 overflow-hidden bg-[#172A45]">
                    <img
                      src={course.thumbnail}
                      alt={course.courseName}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute left-4 top-4 rounded-full border border-yellow-400/20 bg-[#111A2E]/90 px-3 py-1 text-xs font-semibold text-yellow-400 backdrop-blur">
                      {Array.isArray(course.category)
                        ? course.category[0]?.name ||
                          course.category[0]?.categoryName ||
                          "Course"
                        : course.category?.name ||
                          course.category?.categoryName ||
                          "Course"}
                    </div>

                    {/* Remove Wishlist */}
                    <button
                      onClick={() => handleRemove(course._id)}
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-red-400/20 bg-[#111A2E]/90 text-red-400 backdrop-blur transition hover:scale-110 hover:bg-red-500 hover:text-white"
                    >
                      <Heart
                        size={19}
                        className="fill-current"
                      />
                    </button>
                  </div>

                  {/* Course Information */}
                  <div className="p-5">
                    <h3 className="line-clamp-1 text-lg font-bold text-white transition group-hover:text-yellow-400">
                      {course.courseName}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">
                      {course.courseDescription}
                    </p>

                    {/* Instructor */}
                    <div className="mt-4 flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-yellow-400/10">
                        {course.instructor?.image ? (
                          <img
                            src={course.instructor.image}
                            alt="Instructor"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <GraduationCap
                            size={17}
                            className="text-yellow-400"
                          />
                        )}
                      </div>

                      <span className="text-sm text-slate-400">
                        {course.instructor?.firstName || "Instructor"}{" "}
                        {course.instructor?.lastName || ""}
                      </span>
                    </div>

                    {/* Course Details */}
                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <BookOpen size={15} />
                        {course.courseContent?.length || 0} Sections
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Users size={15} />
                        {course.studentEnrolled?.length || 0} Students
                      </div>

                      <div className="flex items-center gap-1 text-xs text-yellow-400">
                        <Star
                          size={14}
                          className="fill-yellow-400"
                        />
                        {course.ratingAndReviews?.length || 0}
                      </div>
                    </div>

                    {/* Price and Actions */}
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          Course Price
                        </p>

                        <p className="mt-1 text-2xl font-bold text-white">
                          ₹{course.price}
                        </p>
                      </div>

                      <button
                        onClick={() => handleAddToCart(course)}
                        disabled={alreadyInCart}
                        className="flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                      >
                        <ShoppingCart size={17} />

                        {alreadyInCart
                          ? "Added to Cart"
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Wishlist;