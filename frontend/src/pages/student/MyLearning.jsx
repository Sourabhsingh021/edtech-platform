import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  PlayCircle,
  Clock,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";

import { getStudentCourses } from "../../services/courseService.js";

const MyLearning = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        setLoading(true);

        const response = await getStudentCourses();
        setCourses(response.data || []);
      } catch (error) {
        console.error("Failed to fetch enrolled courses:", error);

        toast.error(
          error.response?.data?.message ||
            "Unable to load your courses"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  const filteredCourses = courses.filter((course) =>
    course.courseName?.toLowerCase().includes(search.toLowerCase())
  );

  const completedCourses = courses.filter(
    (course) => Number(course.progressPercentage) >= 100
  ).length;

  const inProgressCourses = courses.filter(
    (course) => Number(course.progressPercentage) < 100
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-[#172A45] via-[#14243B] to-[#111A2E] p-7 sm:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              Your Learning Journey
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              My <span className="text-yellow-400">Learning</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Continue where you left off, track your progress,
              and build new skills with your enrolled courses.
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

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Enrolled Courses</p>
            <BookOpen className="text-yellow-400" size={22} />
          </div>

          <h2 className="mt-4 text-3xl font-bold text-white">
            {courses.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Completed Courses</p>
            <GraduationCap className="text-green-400" size={22} />
          </div>

          <h2 className="mt-4 text-3xl font-bold text-white">
            {completedCourses}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">In Progress</p>
            <PlayCircle className="text-blue-400" size={22} />
          </div>

          <h2 className="mt-4 text-3xl font-bold text-white">
            {inProgressCourses}
          </h2>
        </div>
      </section>

      {/* Course Listing */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">
              Your Courses
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Pick up your learning journey.
            </p>
          </div>

          <span className="text-sm text-slate-500">
            {filteredCourses.length} courses found
          </span>
        </div>

        {/* Search */}
        {courses.length > 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 transition focus-within:border-yellow-400/40">
            <Search size={19} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search your enrolled courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        )}

        {/* Empty State */}
        {courses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-yellow-400/10">
              <BookOpen size={36} className="text-yellow-400" />
            </div>

            <h3 className="mt-6 text-xl font-bold text-white">
              No courses yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You haven't enrolled in any courses yet.
              Explore our courses and start learning today.
            </p>

            <Link
              to="/student/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
            >
              Explore Courses
            </Link>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] p-12 text-center">
            <p className="text-slate-400">
              No courses match your search.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
              const progress = Math.min(
                100,
                Math.max(
                  0,
                  Number(course.progressPercentage) || 0
                )
              );

              const isCompleted = progress >= 100;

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

                    <div
                      className={`absolute left-4 top-4 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur ${
                        isCompleted
                          ? "border-green-400/20 bg-green-400/10 text-green-400"
                          : "border-yellow-400/20 bg-[#111A2E]/90 text-yellow-400"
                      }`}
                    >
                      {isCompleted ? "Completed" : "In Progress"}
                    </div>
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
                      <GraduationCap
                        size={17}
                        className="text-yellow-400"
                      />

                      <span className="text-sm text-slate-400">
                        {course.instructor?.firstName || "Instructor"}{" "}
                        {course.instructor?.lastName || ""}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="mt-5 border-t border-white/10 pt-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          Your Progress
                        </span>

                        <span className="text-sm font-semibold text-yellow-400">
                          {progress}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isCompleted ? "bg-green-400" : "bg-yellow-400"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <PlayCircle size={14} />
                          {course.completedLessons || 0}/
                          {course.totalLessons || 0} Lessons
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {isCompleted ? "Completed" : "Keep going"}
                        </span>
                      </div>
                    </div>

                    {/* Course Action */}
                    {isCompleted ? (
                      <Link
                        to={`/courses/${course._id}#course-review-form`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
                      >
                        <Star size={18} />
                        Rate & Review
                      </Link>
                    ) : (
                      <Link
                        to={`/student/learn/${course._id}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
                      >
                        <PlayCircle size={18} />
                        Continue Learning
                      </Link>
                    )}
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

export default MyLearning;