import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  BookOpen,
  GraduationCap,
  FileText,
  Users,
  PlusCircle,
  BarChart3,
  Loader2,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  Edit,
  Eye,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getInstructorCourses } from "../../services/courseService.js";
import { getInstructorEarnings } from "../../services/paymentService.js";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const InstructorDashBoard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [courses, setCourses] = useState([]);

  const [earnings, setEarnings] = useState({
    totalEarnings: 0,
    totalSales: 0,
    currentMonthEarnings: 0,
    previousMonthEarnings: 0,
    monthlyEarnings: [],
  });

  const [loading, setLoading] = useState(true);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [courseResponse, earningsResponse] = await Promise.all([
          getInstructorCourses(),
          getInstructorEarnings(),
        ]);

        const courseData =
          courseResponse?.data?.courses ??
          courseResponse?.courses ??
          courseResponse?.data ??
          courseResponse;

        const earningsData =
          earningsResponse?.data ?? earningsResponse;

        setCourses(Array.isArray(courseData) ? courseData : []);

        setEarnings({
          totalEarnings: earningsData?.totalEarnings ?? 0,
          totalSales: earningsData?.totalSales ?? 0,
          currentMonthEarnings:
            earningsData?.currentMonthEarnings ?? 0,
          previousMonthEarnings:
            earningsData?.previousMonthEarnings ?? 0,
          monthlyEarnings: Array.isArray(
            earningsData?.monthlyEarnings
          )
            ? earningsData.monthlyEarnings
            : [],
        });
      } catch (error) {
        console.error("Dashboard error:", error);
        toast.error("Unable to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Course statistics
  const publishedCourses = courses.filter(
    (course) => course.status === "Published"
  );

  const draftCourses = courses.filter(
    (course) => course.status !== "Published"
  );

  const totalEnrollments = courses.reduce(
    (total, course) =>
      total + (course.studentEnrolled?.length || 0),
    0
  );

  const stats = [
    {
      title: "Total Courses",
      value: courses.length,
      icon: BookOpen,
      color: "text-blue-400",
      bg: "bg-blue-400/10",
    },
    {
      title: "Published Courses",
      value: publishedCourses.length,
      icon: GraduationCap,
      color: "text-green-400",
      bg: "bg-green-400/10",
    },
    {
      title: "Draft Courses",
      value: draftCourses.length,
      icon: FileText,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
    },
    {
      title: "Total Enrollments",
      value: totalEnrollments,
      icon: Users,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
    },
  ];

  // Recent courses
  const recentCourses = [...courses]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  // Earnings chart data
  const chartData = earnings.monthlyEarnings.map((item) => ({
    month: item.month,
    earnings: Number(
      item.earnings ?? item.totalEarnings ?? 0
    ),
  }));

  // Quick actions
  const quickActions = [
    {
      title: "Create New Course",
      description: "Start building a new course",
      icon: PlusCircle,
      action: () => navigate("/instructor/create-course"),
    },
    {
      title: "My Courses",
      description: "Manage your existing courses",
      icon: BookOpen,
      action: () => navigate("/instructor/my-courses"),
    },
    {
      title: "View Analytics",
      description: "Track your course performance",
      icon: BarChart3,
      action: () => {
        document
          .getElementById("earnings-section")
          ?.scrollIntoView({ behavior: "smooth" });
      },
    },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-yellow-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-8 bg-[#080F1D] p-4 text-white sm:p-6 lg:p-8">

      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#172A45] via-[#14243B] to-[#111A2E] p-6 sm:p-8">
        <div className="relative z-10">
          <p className="mb-2 text-sm font-medium text-yellow-400">
            INSTRUCTOR DASHBOARD
          </p>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Welcome back, {user?.firstName || "Instructor"}!
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
            Manage your courses, track student enrollments,
            and monitor your earnings from one place.
          </p>

          <button
            onClick={() => navigate("/instructor/create-course")}
            className="mt-6 flex items-center gap-2 rounded-lg bg-yellow-400 px-5 py-3 font-semibold text-black transition hover:bg-yellow-300"
          >
            <PlusCircle size={19} />
            Create New Course
          </button>
        </div>

        <GraduationCap
          size={180}
          className="absolute -right-6 -bottom-8 hidden rotate-[-15deg] text-white/5 sm:block"
        />
      </section>

      {/* Course Statistics */}
      <section>
        <h2 className="mb-5 text-xl font-semibold">
          Course Overview
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl border border-white/10 bg-[#111A2E] p-5 transition hover:border-yellow-400/30"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">
                    {stat.title}
                  </p>

                  <div className={`rounded-lg p-3 ${stat.bg}`}>
                    <Icon size={21} className={stat.color} />
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-bold">
                  {stat.value}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* Earnings Overview */}
      <section id="earnings-section">
        <div className="mb-5">
          <h2 className="text-xl font-semibold">
            Earnings Overview
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Track your course sales and earnings.
          </p>
        </div>

        {/* Earnings Cards */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Total Earnings
              </p>

              <div className="rounded-lg bg-green-400/10 p-3">
                <IndianRupee
                  className="text-green-400"
                  size={21}
                />
              </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold">
              {formatCurrency(earnings.totalEarnings)}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Lifetime course sales
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                This Month
              </p>

              <div className="rounded-lg bg-yellow-400/10 p-3">
                <TrendingUp
                  className="text-yellow-400"
                  size={21}
                />
              </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold">
              {formatCurrency(earnings.currentMonthEarnings)}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Current month earnings
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#111A2E] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">
                Total Sales
              </p>

              <div className="rounded-lg bg-purple-400/10 p-3">
                <Users
                  className="text-purple-400"
                  size={21}
                />
              </div>
            </div>

            <h3 className="mt-4 text-2xl font-bold">
              {earnings.totalSales}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              Paid course purchases
            </p>
          </div>

        </div>

        {/* Earnings Chart */}
        <div className="rounded-xl border border-white/10 bg-[#111A2E] p-5 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">
                Monthly Earnings
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Earnings over the last six months
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-yellow-400">
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              Earnings
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 5,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#263449"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    stroke="#94A3B8"
                    tick={{
                      fill: "#94A3B8",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    stroke="#94A3B8"
                    tick={{
                      fill: "#94A3B8",
                      fontSize: 12,
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#172A45",
                      border: "1px solid #334155",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                    formatter={(value) => [
                      formatCurrency(value),
                      "Earnings",
                    ]}
                  />

                  <Line
                    type="monotone"
                    dataKey="earnings"
                    stroke="#FACC15"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: "#FACC15",
                      strokeWidth: 2,
                      stroke: "#111A2E",
                    }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-[250px] flex-col items-center justify-center text-center">
              <BarChart3
                size={42}
                className="mb-3 text-slate-600"
              />

              <p className="font-medium text-slate-300">
                No earnings data available
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Your earnings graph will appear when students purchase your courses.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-5 text-xl font-semibold">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                onClick={item.action}
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111A2E] p-5 text-left transition hover:border-yellow-400/40 hover:bg-[#14243B]"
              >
                <div className="flex items-center gap-4">
                  <div className="rounded-lg bg-yellow-400/10 p-3">
                    <Icon
                      size={23}
                      className="text-yellow-400"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-slate-500 transition group-hover:text-yellow-400"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Courses */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              Recent Courses
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Your recently created courses
            </p>
          </div>

          <button
            onClick={() => navigate("/instructor/my-courses")}
            className="flex items-center gap-2 text-sm font-medium text-yellow-400 hover:text-yellow-300"
          >
            View All
            <ArrowUpRight size={17} />
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111A2E]">
          {recentCourses.length > 0 ? (
            <div className="divide-y divide-white/10">
              {recentCourses.map((course) => (
                <div
                  key={course._id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-[#14243B] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={
                        course.thumbnail ||
                        "https://placehold.co/100x70/14243B/FFFFFF?text=Course"
                      }
                      alt={course.courseName || "Course"}
                      className="h-16 w-24 rounded-lg object-cover"
                    />

                    <div className="min-w-0">
                      <h3 className="truncate font-semibold">
                        {course.courseName}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {course.studentEnrolled?.length || 0} students enrolled
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                          course.status === "Published"
                            ? "bg-green-400/10 text-green-400"
                            : "bg-orange-400/10 text-orange-400"
                        }`}
                      >
                        {course.status || "Draft"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        navigate(
                          `/instructor/course-builder/${course._id}`
                        )
                      }
                      className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-yellow-400 hover:text-yellow-400"
                    >
                      <Edit size={15} />
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        navigate(
                          `/instructor/course-builder/${course._id}`
                        )
                      }
                      className="rounded-lg bg-yellow-400 p-2 text-black transition hover:bg-yellow-300"
                      title="Open course"
                    >
                      <Eye size={17} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <BookOpen
                size={42}
                className="mb-3 text-slate-600"
              />

              <h3 className="font-semibold text-slate-300">
                No courses created yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Start by creating your first course.
              </p>

              <button
                onClick={() =>
                  navigate("/instructor/create-course")
                }
                className="mt-5 rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-black hover:bg-yellow-300"
              >
                Create Course
              </button>
            </div>
          )}
        </div>
      </section>

    </div>
  );
};

export default InstructorDashBoard;