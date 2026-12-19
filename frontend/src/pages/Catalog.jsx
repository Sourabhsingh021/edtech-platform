import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BookOpen,
  Users,
  Star,
  GraduationCap,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";
import { getAllCourses } from "../services/courseService.js";

const Catalog = () => {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await getAllCourses();

        const courseData = response.data || [];

        const publishedCourses = courseData.filter(
          (course) => course.status === "Published"
        );

        setCourses(publishedCourses);

        const categoryNames = publishedCourses.flatMap((course) => {
          const courseCategories = Array.isArray(course.category)
            ? course.category
            : [course.category];

          return courseCategories
            .filter(Boolean)
            .map((category) =>
              typeof category === "string"
                ? category
                : category.name ||
                  category.categoryName ||
                  category.title
            )
            .filter(Boolean);
        });

        setCategories(["All", ...new Set(categoryNames)]);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
        toast.error("Unable to load courses.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const getCategoryName = (category) => {
    const item = Array.isArray(category) ? category[0] : category;

    if (!item) return "General";

    if (typeof item === "string") return item;

    return item.name || item.categoryName || item.title || "General";
  };

  const getInstructorName = (instructor) => {
    if (!instructor) return "SkillBridge Instructor";

    return (
      `${instructor.firstName || ""} ${
        instructor.lastName || ""
      }`.trim() || "SkillBridge Instructor"
    );
  };

  const filteredCourses = useMemo(() => {
    let result = courses.filter((course) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        course.courseName?.toLowerCase().includes(searchText) ||
        course.courseDescription?.toLowerCase().includes(searchText) ||
        getInstructorName(course.instructor)
          .toLowerCase()
          .includes(searchText);

      const categoryNames = (
        Array.isArray(course.category)
          ? course.category
          : [course.category]
      )
        .filter(Boolean)
        .map((category) =>
          typeof category === "string"
            ? category
            : category.name ||
              category.categoryName ||
              category.title
        );

      const matchesCategory =
        selectedCategory === "All" ||
        categoryNames.includes(selectedCategory);

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "price-low") {
      result.sort(
        (a, b) => Number(a.price || 0) - Number(b.price || 0)
      );
    } else if (sortBy === "price-high") {
      result.sort(
        (a, b) => Number(b.price || 0) - Number(a.price || 0)
      );
    } else if (sortBy === "name") {
      result.sort((a, b) =>
        (a.courseName || "").localeCompare(b.courseName || "")
      );
    }

    return result;
  }, [courses, search, selectedCategory, sortBy]);

  const getLessonCount = (course) => {
    return (
      course.courseContent?.reduce(
        (total, section) =>
          total + (section.subSection?.length || 0),
        0
      ) || 0
    );
  };

  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-28">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
            <GraduationCap size={30} className="text-yellow-400" />
          </div>

          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
            Explore SkillBridge
          </p>

          <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">
            Discover Courses.
            <br />
            <span className="text-yellow-400">
              Build Your Future.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
            Explore practical courses, learn new skills and take the next
            step towards your career goals.
          </p>

          <div className="mx-auto mt-10 flex max-w-2xl items-center gap-3 rounded-2xl border border-white/10 bg-[#111A2E] px-5 py-4 shadow-xl focus-within:border-yellow-400/50">
            <Search className="shrink-0 text-slate-400" size={22} />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses, topics or instructors..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <BookOpen size={17} className="text-yellow-400" />
              {courses.length} Published Courses
            </span>

            <span className="flex items-center gap-2">
              <GraduationCap size={17} className="text-yellow-400" />
              Learn at Your Pace
            </span>
          </div>
        </div>
      </section>

      {/* Course Listing */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
              Our Courses
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Explore Our Learning Library
            </h2>

            <p className="mt-3 text-slate-400">
              Find the right course to develop your skills.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal size={19} className="text-yellow-400" />

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400/50"
            >
              <option value="popular">Default sorting</option>
              <option value="name">Name: A to Z</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-10 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                selectedCategory === category
                  ? "bg-yellow-400 text-slate-950"
                  : "border border-white/10 bg-[#111A2E] text-slate-300 hover:border-yellow-400/40 hover:text-yellow-400"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-yellow-400/20 border-t-yellow-400" />
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#111A2E] px-6 py-20 text-center">
            <BookOpen size={48} className="mx-auto text-slate-500" />

            <h3 className="mt-5 text-xl font-bold">
              {courses.length === 0
                ? "No published courses yet"
                : "No courses found"}
            </h3>

            <p className="mt-3 text-sm text-slate-400">
              {courses.length === 0
                ? "New courses will appear here once instructors publish them."
                : "Try changing your search or category filter."}
            </p>

            {(search || selectedCategory !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {filteredCourses.length}
              </span>{" "}
              courses
            </p>

            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course) => (
                <Link
                  key={course._id}
                  to={`/courses/${course._id}`}
                  className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#080F1D]"
                  aria-label={`View details for ${course.courseName}`}
                >
                  <article className="h-full overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E] transition duration-300 group-hover:-translate-y-1 group-hover:border-yellow-400/30 group-hover:shadow-xl group-hover:shadow-black/20">
                    {/* Thumbnail */}
                    <div className="relative h-52 overflow-hidden bg-[#14243B]">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.courseName}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <GraduationCap
                            size={55}
                            className="text-yellow-400/50"
                          />
                        </div>
                      )}

                      <span className="absolute left-4 top-4 rounded-full border border-yellow-400/20 bg-[#080F1D]/90 px-3 py-1.5 text-xs font-semibold text-yellow-400">
                        {getCategoryName(course.category)}
                      </span>
                    </div>

                    {/* Course Details */}
                    <div className="p-6">
                      <h3 className="line-clamp-2 min-h-14 text-xl font-bold transition group-hover:text-yellow-400">
                        {course.courseName}
                      </h3>

                      <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-slate-400">
                        {course.courseDescription}
                      </p>

                      <div className="mt-5 flex items-center gap-3 border-b border-white/10 pb-5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-400/10 text-sm font-bold text-yellow-400">
                          {course.instructor?.firstName?.charAt(0) || "I"}
                        </div>

                        <div>
                          <p className="text-xs text-slate-500">
                            Instructor
                          </p>
                          <p className="text-sm font-medium text-slate-300">
                            {getInstructorName(course.instructor)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <BookOpen
                            size={15}
                            className="text-yellow-400"
                          />
                          {getLessonCount(course)} Lessons
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Users
                            size={15}
                            className="text-yellow-400"
                          />
                          {course.studentEnrolled?.length || 0} Students
                        </span>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                        <div>
                          <p className="text-xs text-slate-500">
                            Course Price
                          </p>

                          <p className="mt-1 text-xl font-bold text-yellow-400">
                            {Number(course.price) === 0
                              ? "Free"
                              : `₹${Number(course.price).toLocaleString(
                                  "en-IN"
                                )}`}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-slate-950 transition group-hover:bg-yellow-300">
                          View Details
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Bottom CTA */}
      <section className="border-t border-white/10 bg-[#111A2E]">
        <div className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8">
          <Star size={30} className="mx-auto text-yellow-400" />

          <h2 className="mt-5 text-3xl font-bold">
            Start Learning with{" "}
            <span className="text-yellow-400">SkillBridge</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            Create an account and start building the skills that move your
            future forward.
          </p>

          <Link
            to="/signup"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Catalog;