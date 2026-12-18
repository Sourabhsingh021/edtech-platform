import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BookOpen,
  Clock3,
  Trophy,
  Target,
  ArrowRight,
  Compass,
  GraduationCap,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { getStudentCourses } from "../../services/courseService.js";

const StudentDashboard = () => {
  const { user } = useSelector((state) => state.auth);

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch enrolled courses from backend
  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      try {
        setLoading(true);

        const response = await getStudentCourses();

        setEnrolledCourses(response.data || []);
      } catch (error) {
        console.error("Failed to fetch enrolled courses:", error);

        toast.error(
          error.response?.data?.message ||
            "Unable to load your enrolled courses.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEnrolledCourses();
  }, []);

  // Calculate statistics
  const completedCourses = enrolledCourses.filter(
    (course) => course.progressPercentage === 100,
  ).length;

  const averageProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce(
            (total, course) =>
              total + (course.progressPercentage || 0),
            0,
          ) / enrolledCourses.length,
        )
      : 0;

  const stats = [
    {
      title: "Enrolled Courses",
      value: enrolledCourses.length,
      icon: BookOpen,
      description: "Courses you're learning",
    },
    {
      title: "Completed Courses",
      value: completedCourses,
      icon: Trophy,
      description: "Keep learning to achieve more",
    },
    {
      title: "Learning Hours",
      value: 0,
      icon: Clock3,
      description: "Time spent learning",
    },
    {
      title: "Learning Goals",
      value: `${averageProgress}%`,
      icon: Target,
      description: "Your average learning progress",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#172A45] via-[#14243B] to-[#111A2E] p-6 sm:p-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-300">
              <Sparkles size={14} />
              Your learning journey continues
            </div>

            <h1 className="text-3xl font-bold text-white sm:text-4xl">
              Welcome back,{" "}
              <span className="text-yellow-400">
                {user?.firstName || "Learner"}!
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
              Every new skill brings you one step closer to your goals.
              Continue learning and make today count.
            </p>

            <Link
              to="/student/courses"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300"
            >
              Explore Courses
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="hidden h-40 w-40 shrink-0 items-center justify-center rounded-full border border-yellow-400/20 bg-yellow-400/5 md:flex">
            <GraduationCap
              size={95}
              strokeWidth={1.2}
              className="text-yellow-400"
            />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-white">
            Your Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Track your learning activity.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, icon: Icon, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/10 bg-[#111A2E] p-5 transition hover:border-yellow-400/30"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-yellow-400/10 p-3">
                  <Icon size={22} className="text-yellow-400" />
                </div>

                <span className="text-2xl font-bold text-white">
                  {loading ? "--" : value}
                </span>
              </div>

              <h3 className="mt-5 font-semibold text-white">
                {title}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Continue Learning */}
      <section>
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Continue Learning
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Pick up where you left off.
            </p>
          </div>

          <Link
            to="/student/my-learning"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-yellow-400 hover:text-yellow-300"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-48 items-center justify-center rounded-2xl border border-white/10 bg-[#111A2E]">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
          </div>
        ) : enrolledCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-6 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400/10">
              <BookOpen size={30} className="text-yellow-400" />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-white">
              Your learning journey starts here!
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              You haven't enrolled in any courses yet. Explore our courses
              and find something you'd love to learn.
            </p>

            <Link
              to="/student/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300"
            >
              <Compass size={17} />
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {enrolledCourses.slice(0, 4).map((course) => (
              <div
                key={course._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E] transition hover:border-yellow-400/30"
              >
                <img
                  src={course.thumbnail}
                  alt={course.courseName}
                  className="h-44 w-full object-cover"
                />

                <div className="p-5">
                  <h3 className="line-clamp-1 font-semibold text-white">
                    {course.courseName}
                  </h3>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-400">
                      {course.completedLessons || 0}/
                      {course.totalLessons || 0} lessons
                    </span>

                    <span className="text-sm font-semibold text-yellow-400">
                      {course.progressPercentage || 0}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700">
                    <div
                      className="h-full rounded-full bg-yellow-400 transition-all"
                      style={{
                        width: `${Math.min(
                          course.progressPercentage || 0,
                          100,
                        )}%`,
                      }}
                    />
                  </div>

                  <Link
                    to={`/student/learn/${course._id}`}
                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-yellow-400 transition hover:text-yellow-300"
                  >
                    <PlayCircle size={17} />
                    Continue Learning
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Discover Courses */}
      <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-white">
              Discover Something New
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Explore new topics and expand your skill set with SkillBridge.
            </p>
          </div>

          <Link
            to="/student/courses"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-yellow-400/30 px-5 py-3 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-400 hover:text-slate-950"
          >
            Explore Courses
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default StudentDashboard;