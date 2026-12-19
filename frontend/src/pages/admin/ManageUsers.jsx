import { useEffect, useState } from "react";
import {
  Users,
  Search,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { getAdminUsers } from "../../services/adminService";

const PAGE_SIZE = 10;

const roleStyles = {
  student: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  instructor: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  admin: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
};

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0,
    pageSize: PAGE_SIZE,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchUsers();
    }, 350);

    return () => clearTimeout(delay);
  }, [search, role, page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminUsers({
        page,
        limit: PAGE_SIZE,
        search,
        role,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to fetch users");
      }

      setUsers(response.data.users || []);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Fetch admin users error:", error);

      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load users"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleChange = (value) => {
    setRole(value);
    setPage(1);
  };

  const getRoleIcon = (accountType) => {
    if (accountType === "student") return BookOpen;
    if (accountType === "instructor") return GraduationCap;
    return ShieldCheck;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-yellow-400">
          USER MANAGEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Manage Users
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          View and manage all registered SkillBridge accounts.
        </p>
      </section>

      {/* User Count */}
      <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-400">
              Total Users
            </p>

            <h2 className="mt-1 text-2xl font-bold text-white">
              {loading ? "..." : pagination.totalUsers}
            </h2>
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-white/10 bg-[#111A2E] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-yellow-400/50"
          />
        </div>

        <select
          value={role}
          onChange={(e) => handleRoleChange(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400/50"
        >
          <option value="all">All Roles</option>
          <option value="student">Students</option>
          <option value="instructor">Instructors</option>
          <option value="admin">Admins</option>
        </select>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 text-sm text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Users Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
        <div className="border-b border-white/10 p-5">
          <h2 className="font-semibold text-white">
            Registered Users
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Showing {users.length} of {pagination.totalUsers} users
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw
              size={28}
              className="animate-spin text-yellow-400"
            />

            <p className="mt-4 text-sm text-slate-400">
              Loading users...
            </p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-20 text-center">
            <Users
              size={38}
              className="mx-auto text-slate-600"
            />

            <p className="mt-4 font-medium text-white">
              No users found
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or role filter.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="border-b border-white/10 bg-[#14243B]">
                  <tr className="text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4 font-medium">User</th>
                    <th className="px-6 py-4 font-medium">Email</th>
                    <th className="px-6 py-4 font-medium">Role</th>
                    <th className="px-6 py-4 font-medium">Joined</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {users.map((user) => {
                    const RoleIcon = getRoleIcon(user.accountType);

                    return (
                      <tr
                        key={user._id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                user.image ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  `${user.firstName} ${user.lastName}`
                                )}&background=14243B&color=FFC800`
                              }
                              alt={`${user.firstName} ${user.lastName}`}
                              className="h-10 w-10 rounded-full border border-white/10 object-cover"
                            />

                            <div>
                              <p className="text-sm font-medium text-white">
                                {user.firstName} {user.lastName}
                              </p>

                              <p className="text-xs text-slate-500">
                                ID: {user._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-400">
                          {user.email}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${
                              roleStyles[user.accountType] ||
                              "border-white/10 text-slate-400"
                            }`}
                          >
                            <RoleIcon size={14} />
                            {user.accountType}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-400">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-white/5 md:hidden">
              {users.map((user) => {
                const RoleIcon = getRoleIcon(user.accountType);

                return (
                  <div key={user._id} className="space-y-3 p-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          user.image ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            `${user.firstName} ${user.lastName}`
                          )}&background=14243B&color=FFC800`
                        }
                        alt={`${user.firstName} ${user.lastName}`}
                        className="h-11 w-11 rounded-full border border-white/10 object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {user.firstName} {user.lastName}
                        </p>

                        <p className="truncate text-xs text-slate-400">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium capitalize ${
                          roleStyles[user.accountType] ||
                          "border-white/10 text-slate-400"
                        }`}
                      >
                        <RoleIcon size={14} />
                        {user.accountType}
                      </span>

                      <span className="text-xs text-slate-500">
                        Joined {formatDate(user.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && users.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Page {pagination.currentPage} of{" "}
              {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ManageUsers;