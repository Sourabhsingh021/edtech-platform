import { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  BookOpen,
  IndianRupee,
  ArrowUpRight,
  Activity,
  FolderKanban,
  Settings,
  UserPlus,
  ShoppingCart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getAdminDashboardStats } from "../../services/adminService";

const quickActions = [
  {
    title: "Manage Categories",
    description: "Create and organize course categories.",
    icon: FolderKanban,
    path: "/admin/categories",
  },
  {
    title: "Manage Users",
    description: "View students and instructors.",
    icon: Users,
    path: "/admin/users",
  },
  {
    title: "Manage Courses",
    description: "Review and manage platform courses.",
    icon: BookOpen,
    path: "/admin/courses",
  },
  {
    title: "Admin Settings",
    description: "Manage your administrator account.",
    icon: Settings,
    path: "/admin/settings",
  },
];

const activityIcon = (type) => {
  if (type === "enrollment") return ShoppingCart;
  if (type === "signup") return UserPlus;
  return Activity;
};

const activityColor = (type) => {
  if (type === "enrollment") return "bg-green-400/10 text-green-400";
  if (type === "signup") return "bg-blue-400/10 text-blue-400";
  return "bg-slate-400/10 text-slate-400";
};

const formatRelativeTime = (timestamp) => {
  if (!timestamp) return "";
  const diff = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalInstructors: 0,
    totalCourses: 0,
    totalRevenue: 0,
    recentActivity: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminDashboardStats();

        if (!response?.success) {
          throw new Error(
            response?.message || "Unable to fetch dashboard statistics"
          );
        }

        setStats(response.data);
      } catch (err) {
        console.error("Dashboard stats error:", err);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load dashboard statistics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

  const statCards = [
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: Users,
      description: "Platform student accounts",
    },
    {
      title: "Total Instructors",
      value: stats.totalInstructors,
      icon: GraduationCap,
      description: "Registered instructors",
    },
    {
      title: "Total Courses",
      value: stats.totalCourses,
      icon: BookOpen,
      description: "Courses on SkillBridge",
    },
    {
      title: "Total Revenue",
      value: `₹${Number(stats.totalRevenue).toLocaleString("en-IN")}`,
      icon: IndianRupee,
      description: "Successful payments",
    },
  ];

  return (
    <div className="space-y-9">
      {/* Heading */}
      <section>
        <p className="text-sm font-medium text-yellow-400">OVERVIEW</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-slate-400">
          Monitor and manage your SkillBridge learning platform.
        </p>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-white/10 bg-[#111A2E] p-5 transition hover:-translate-y-1 hover:border-yellow-400/20"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
                  <Icon size={23} />
                </div>
                <ArrowUpRight size={19} className="text-slate-600" />
              </div>

              <p className="mt-6 text-sm text-slate-400">{stat.title}</p>
              <h2 className="mt-2 text-3xl font-bold text-white">
                {loading ? "..." : stat.value}
              </h2>
              <p className="mt-2 text-xs text-slate-500">{stat.description}</p>
            </div>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-white">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-400">
            Common platform management operations.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                to={action.path}
                className="group rounded-2xl border border-white/10 bg-[#111A2E] p-5 transition hover:border-yellow-400/30 hover:bg-[#14243B]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400 transition group-hover:bg-yellow-400 group-hover:text-slate-950">
                  <Icon size={23} />
                </div>

                <h3 className="mt-5 font-semibold text-white">{action.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {action.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-yellow-400">
                  Open Module
                  <ArrowUpRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Platform Activity */}
      <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
            <Activity size={22} />
          </div>
          <div>
            <h2 className="font-bold text-white">Platform Activity</h2>
            <p className="text-xs text-slate-500">Recent platform events</p>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
            <p className="mt-4 text-sm text-slate-400">Loading activity...</p>
          </div>
        ) : stats.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="space-y-3">
            {stats.recentActivity.map((activity, index) => {
              const Icon = activityIcon(activity.type);
              const colorClass = activityColor(activity.type);
              return (
                <div
                  key={index}
                  className="flex items-start gap-4 rounded-xl border border-white/5 bg-[#0D1728] p-4"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClass}`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-300">{activity.message}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatRelativeTime(activity.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center">
            <Activity size={35} className="mx-auto text-slate-600" />
            <p className="mt-4 text-sm font-medium text-slate-300">
              No recent activity yet.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Activity will appear here as students enroll and new users sign up.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
