import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search,
  BookOpen,
  Star,
  GraduationCap,
  Sparkles,
  Users,
  ShoppingCart,
  Heart,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getAllCourses,
  getAllCategories,
} from "../../services/courseService.js";

import { addToCart, selectCartItems } from "../../redux/slices/cartSlice.js";

import {
  addToWishlist,
  removeFromWishlist,
  selectWishlistItems,
} from "../../redux/slices/wishlistSlice.js";
import { Link } from "react-router-dom";

const BrowseCourses = () => {
  const dispatch = useDispatch();

  const cartItems = useSelector(selectCartItems);
  const wishlistItems = useSelector(selectWishlistItems);

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch courses and categories
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError("");

        const [courseResponse, categoryResponse] = await Promise.all([
          getAllCourses(),
          getAllCategories(),
        ]);

        setCourses(courseResponse.data || []);
        setCategories(categoryResponse.data || []);
      } catch (err) {
        console.error("Failed to fetch courses:", err);
        setError("Unable to load courses. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  // Get category name
  const getCategoryName = (category) => {
    const item = Array.isArray(category) ? category[0] : category;

    if (!item) return "General";

    if (typeof item === "string") return item;

    return item.name || item.categoryName || item.title || "General";
  };

  // Add course to cart
  const handleAddToCart = (course) => {
    const alreadyExists = cartItems.some((item) => item._id === course._id);

    if (alreadyExists) {
      toast.error("Course is already in your cart");
      return;
    }

    dispatch(addToCart(course));
    toast.success("Course added to cart!");
  };

  // Check whether course is already in cart
  const isCourseInCart = (courseId) => {
    return cartItems.some((item) => item._id === courseId);
  };

  // Check whether course is in wishlist
  const isCourseWishlisted = (courseId) => {
    return wishlistItems.some((item) => item._id === courseId);
  };

  // Add or remove course from wishlist
  const handleWishlist = (course) => {
    const alreadyWishlisted = isCourseWishlisted(course._id);

    if (alreadyWishlisted) {
      dispatch(removeFromWishlist(course._id));
      toast.success("Removed from wishlist");
    } else {
      dispatch(addToWishlist(course));
      toast.success("Added to wishlist!");
    }
  };

  // Search and category filtering
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        course.courseName?.toLowerCase().includes(search.toLowerCase()) ||
        course.courseDescription?.toLowerCase().includes(search.toLowerCase());

      const courseCategories = Array.isArray(course.category)
        ? course.category.map((item) => getCategoryName(item))
        : [getCategoryName(course.category)];

      const matchesCategory =
        selectedCategory === "All" ||
        courseCategories.includes(selectedCategory);

      return matchesSearch && matchesCategory;
    });
  }, [courses, search, selectedCategory]);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-[#172A45] via-[#14243B] to-[#111A2E] p-7 sm:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              Expand your knowledge
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              Explore <span className="text-yellow-400">Courses</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Discover courses, learn new skills and take the next step towards
              your career goals.
            </p>
          </div>

          <div className="hidden h-32 w-32 shrink-0 items-center justify-center rounded-full border border-yellow-400/20 bg-yellow-400/5 md:flex">
            <GraduationCap
              size={75}
              strokeWidth={1.2}
              className="text-yellow-400"
            />
          </div>
        </div>
      </section>

      {/* Search and Categories */}
      <section className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 transition focus-within:border-yellow-400/40">
          <Search size={20} className="shrink-0 text-slate-400" />

          <input
            type="text"
            placeholder="Search courses by name or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              selectedCategory === "All"
                ? "bg-yellow-400 text-slate-950"
                : "border border-white/10 bg-[#111A2E] text-slate-400 hover:border-yellow-400/30 hover:text-yellow-400"
            }`}
          >
            All Courses
          </button>

          {categories.map((category) => {
            const categoryName = getCategoryName(category);

            return (
              <button
                key={category._id}
                onClick={() => setSelectedCategory(categoryName)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                  selectedCategory === categoryName
                    ? "bg-yellow-400 text-slate-950"
                    : "border border-white/10 bg-[#111A2E] text-slate-400 hover:border-yellow-400/30 hover:text-yellow-400"
                }`}
              >
                {categoryName}
              </button>
            );
          })}
        </div>
      </section>

      {/* Course Listing */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">Available Courses</h2>

            <p className="mt-1 text-sm text-slate-400">
              Find the right course for your learning journey.
            </p>
          </div>

          <span className="text-sm text-slate-500">
            {filteredCourses.length} courses found
          </span>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-400">
            {error}
          </div>
        )}

        {!error && filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400/10">
              <BookOpen size={30} className="text-yellow-400" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-white">
              No courses found
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Try another search term or select a different category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
              const alreadyInCart = isCourseInCart(course._id);
              const alreadyWishlisted = isCourseWishlisted(course._id);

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

                    {/* Category */}
                    <div className="absolute left-4 top-4 rounded-full border border-yellow-400/20 bg-[#111A2E]/90 px-3 py-1 text-xs font-semibold text-yellow-400 backdrop-blur">
                      {getCategoryName(course.category)}
                    </div>

                    {/* Wishlist Button */}
                    <button
                      onClick={() => handleWishlist(course)}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#111A2E]/90 text-white backdrop-blur transition hover:scale-110 hover:border-red-400"
                      title={
                        alreadyWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                      aria-label={
                        alreadyWishlisted
                          ? "Remove from wishlist"
                          : "Add to wishlist"
                      }
                    >
                      <Heart
                        size={19}
                        className={
                          alreadyWishlisted
                            ? "fill-red-500 text-red-500"
                            : "text-white"
                        }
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
                        <Star size={14} className="fill-yellow-400" />
                        {course.ratingAndReviews?.length || 0}
                      </div>
                    </div>

                    {/* Price and Add to Cart */}
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-500">Course Price</p>

                        <p className="mt-1 text-2xl font-bold text-white">
                          ₹{course.price}
                        </p>
                      </div>

                      <Link
                        to={`/courses/${course._id}`}
                        className="flex items-center justify-center rounded-xl border border-yellow-400/40 px-4 py-2.5 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-400 hover:text-slate-950"
                      >
                        View Details
                      </Link>
                      
                      <button
                        onClick={() => handleAddToCart(course)}
                        disabled={alreadyInCart}
                        className="flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
                      >
                        <ShoppingCart size={17} />

                        {alreadyInCart ? "Added to Cart" : "Add to Cart"}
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

export default BrowseCourses;
