import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Users,
  Award,
  Search,
  Star,
  PlayCircle,
} from "lucide-react";

import { getAllCourses } from "../services/courseService";

const Home = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await getAllCourses();
        setCourses(response.data || []);
      } catch (error) {
        console.error("Failed to fetch courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const filteredCourses = courses.filter((course) =>
    course.courseName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden px-5 py-24 sm:px-8 lg:py-32">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm text-yellow-400">
              <Award size={16} />
              Learn. Build. Grow.
            </div>

            <h1 className="max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Build Skills That
              <span className="block text-yellow-400">
                Build Your Future.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
              Discover practical courses, learn from experienced instructors,
              and develop the skills you need to move forward in your career.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#courses"
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 font-bold text-slate-950 transition hover:bg-yellow-300"
              >
                Explore Courses
                <ArrowRight size={19} />
              </a>

              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-white transition hover:border-yellow-400 hover:text-yellow-400"
              >
                Become an Instructor
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-10">
              <div>
                <h3 className="text-3xl font-bold text-yellow-400">Learn</h3>
                <p className="mt-1 text-sm text-slate-400">At your own pace</p>
              </div>

              <div>
                <h3 className="text-3xl font-bold text-yellow-400">Build</h3>
                <p className="mt-1 text-sm text-slate-400">Real-world skills</p>
              </div>

              <div>
                <h3 className="text-3xl font-bold text-yellow-400">Grow</h3>
                <p className="mt-1 text-sm text-slate-400">Your career</p>
              </div>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-[#111C2E] p-5 shadow-2xl shadow-black/30 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">Your learning journey</p>
                  <h3 className="mt-2 text-2xl font-bold">Start something great.</h3>
                </div>

                <div className="rounded-xl bg-yellow-400/10 p-3 text-yellow-400">
                  <BookOpen size={28} />
                </div>
              </div>

              <div className="mt-8 space-y-4">
                {[
                  { title: "Learn new technologies", subtitle: "Explore new skills" },
                  { title: "Build practical projects", subtitle: "Apply what you learn" },
                  { title: "Advance your career", subtitle: "Take the next step" },
                ].map((item, index) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-4 rounded-2xl border border-white/5 bg-[#080F1D] p-4"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 font-bold text-yellow-400">
                      0{index + 1}
                    </div>

                    <div>
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="mt-1 text-sm text-slate-400">{item.subtitle}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3 rounded-xl bg-yellow-400 p-4 text-slate-950">
                <PlayCircle size={30} />
                <div>
                  <p className="font-bold">Your next chapter starts here.</p>
                  <p className="text-sm">Start learning today.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="border-y border-white/10 bg-[#0D1728] px-5 py-12 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "Practical Learning",
              description: "Learn skills through structured courses.",
            },
            {
              icon: Users,
              title: "Expert Instructors",
              description: "Learn from experienced educators.",
            },
            {
              icon: Award,
              title: "Career Growth",
              description: "Build knowledge for your next opportunity.",
            },
          ].map((feature) => {
            const Icon = feature.icon;

            return (
              <div key={feature.title} className="flex items-center gap-4">
                <div className="rounded-xl bg-yellow-400/10 p-4 text-yellow-400">
                  <Icon size={27} />
                </div>

                <div>
                  <h3 className="font-bold">{feature.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED COURSES */}
      <section id="courses" className="px-5 py-24 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-semibold text-yellow-400">START LEARNING</p>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                Explore Our Courses
              </h2>
              <p className="mt-3 text-slate-400">
                Find the right course to develop your skills.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111C2E] px-4 py-3">
              <Search size={19} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-56"
              />
            </div>
          </div>

          {loading ? (
            <div className="mt-12 text-center text-slate-400">
              Loading courses...
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-white/10 bg-[#111C2E] p-12 text-center">
              <BookOpen className="mx-auto text-yellow-400" size={40} />
              <h3 className="mt-4 text-xl font-bold">No courses found</h3>
              <p className="mt-2 text-slate-400">
                {search
                  ? "Try searching with another course name."
                  : "New courses will appear here soon."}
              </p>
            </div>
          ) : (
            <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.slice(0, 6).map((course) => (
                <div
                  key={course._id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111C2E] transition hover:-translate-y-1 hover:border-yellow-400/40"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={course.thumbnail}
                      alt={course.courseName}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute right-3 top-3 rounded-lg bg-[#080F1D]/90 px-3 py-1.5 text-sm font-bold text-yellow-400">
                      ₹{course.price}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="line-clamp-1 text-lg font-bold">
                      {course.courseName}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-400">
                      {course.courseDescription}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <div className="flex items-center gap-1 text-sm text-yellow-400">
                        <Star size={15} fill="currentColor" />
                        <span className="text-slate-300">
                          {course.ratingAndReviews?.length
                            ? (
                                course.ratingAndReviews.reduce(
                                  (sum, review) => sum + (review.rating || 0),
                                  0
                                ) / course.ratingAndReviews.length
                              ).toFixed(1)
                            : "New"}
                        </span>
                      </div>

                      <Link
                        to={`/courses/${course._id}`}
                        className="flex items-center gap-2 text-sm font-semibold text-yellow-400 hover:text-yellow-300"
                      >
                        View Course
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BECOME AN INSTRUCTOR */}
      <section className="px-5 pb-24 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 rounded-3xl border border-yellow-400/20 bg-linear-to-r from-[#111C2E] to-[#17243A] p-8 sm:p-12 md:flex-row">
          <div>
            <p className="font-semibold text-yellow-400">SHARE YOUR KNOWLEDGE</p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Become an Instructor
            </h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-400">
              Share your expertise, create courses and help others build
              valuable skills.
            </p>
          </div>

          <Link
            to="/signup"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-yellow-400 px-6 py-4 font-bold text-slate-950 transition hover:bg-yellow-300"
          >
            Start Teaching
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;