import { useEffect, useState, useCallback } from "react";
import {
  BookOpen,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  Trash2,
  ToggleLeft,
  ToggleRight,
  X,
  AlertTriangle,
  Filter,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  getAdminCourses,
  adminToggleCourseStatus,
  adminDeleteCourse,
} from "../../services/adminService.js";

const PAGE_SIZE = 10;

const statusStyles = {
  Published: "bg-green-400/10 text-green-400 border-green-400/20",
  Draft: "bg-yellow-400/10 text-yellow-400 border-yellow-400/20",
};

const ConfirmModal = ({ open, title, description, onConfirm, onCancel, loading }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111A2E] p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-400">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 className="font-bold text-white">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {loading ? "Deleting..." : "Delete Course"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCourses: 0,
    pageSize: PAGE_SIZE,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const [deleteModal, setDeleteModal] = useState({ open: false, course: null, loading: false });

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminCourses({
        page,
        limit: PAGE_SIZE,
        search,
        status,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to fetch courses");
      }

      setCourses(response.data.courses || []);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error("Fetch admin courses error:", err);
      setError(
        err.response?.data?.message || err.message || "Unable to load courses"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const delay = setTimeout(() => fetchCourses(), 350);
    return () => clearTimeout(delay);
  }, [fetchCourses]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleToggleStatus = async (course) => {
    if (togglingId) return;

    try {
      setTogglingId(course._id);
      const response = await adminToggleCourseStatus(course._id);

      if (!response?.success) throw new Error(response?.message);

      setCourses((prev) =>
        prev.map((c) =>
          c._id === course._id ? { ...c, status: response.data.status } : c
        )
      );

      toast.success(
        `Course ${response.data.status === "Published" ? "published" : "unpublished"} successfully`
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Could not update course status"
      );
    } finally {
      setTogglingId(null);
    }
  };

  const openDeleteModal = (course) => {
    setDeleteModal({ open: true, course, loading: false });
  };

  const closeDeleteModal = () => {
    if (deleteModal.loading) return;
    setDeleteModal({ open: false, course: null, loading: false });
  };

  const handleDeleteCourse = async () => {
    if (!deleteModal.course) return;

    try {
      setDeleteModal((prev) => ({ ...prev, loading: true }));

      const response = await adminDeleteCourse(deleteModal.course._id);

      if (!response?.success) throw new Error(response?.message);

      toast.success("Course deleted successfully");
      setDeleteModal({ open: false, course: null, loading: false });

      setCourses((prev) => prev.filter((c) => c._id !== deleteModal.course._id));

      // Refresh if page becomes empty
      if (courses.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchCourses();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Could not delete course"
      );
      setDeleteModal((prev) => ({ ...prev, loading: false }));
    }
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
        <p className="text-sm font-medium text-yellow-400">COURSE MANAGEMENT</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Manage Courses</h1>
        <p className="mt-2 text-sm text-slate-400">
          View, publish, and manage all courses on SkillBridge.
        </p>
      </section>

      {/* Stats Summary */}
      <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400">Total Courses</p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {loading ? "..." : pagination.totalCourses}
            </h2>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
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
            placeholder="Search by course name..."
            className="w-full rounded-xl border border-white/10 bg-[#111A2E] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-yellow-400/50"
          />
          {search && (
            <button
              onClick={() => handleSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] px-4">
          <Filter size={16} className="text-slate-500" />
          <select
            value={status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="bg-transparent py-3 text-sm text-white outline-none"
          >
            <option value="all" className="bg-[#111A2E]">All Status</option>
            <option value="Published" className="bg-[#111A2E]">Published</option>
            <option value="Draft" className="bg-[#111A2E]">Draft</option>
          </select>
        </div>

        <button
          onClick={fetchCourses}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#111A2E] px-4 py-3 text-sm text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:opacity-50"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Courses Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
        <div className="border-b border-white/10 p-5">
          <h2 className="font-semibold text-white">All Courses</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing {courses.length} of {pagination.totalCourses} courses
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={28} className="animate-spin text-yellow-400" />
            <p className="mt-4 text-sm text-slate-400">Loading courses...</p>
          </div>
        ) : courses.length === 0 ? (
          <div className="py-20 text-center">
            <BookOpen size={38} className="mx-auto text-slate-600" />
            <p className="mt-4 font-medium text-white">No courses found</p>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="border-b border-white/10 bg-[#14243B]">
                  <tr className="text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4 font-medium">Course</th>
                    <th className="px-6 py-4 font-medium">Instructor</th>
                    <th className="px-6 py-4 font-medium">Category</th>
                    <th className="px-6 py-4 font-medium">Price</th>
                    <th className="px-6 py-4 font-medium">Students</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Created</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {courses.map((course) => (
                    <tr
                      key={course._id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      {/* Course */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={course.thumbnail}
                            alt={course.courseName}
                            className="h-12 w-16 rounded-lg object-cover"
                            onError={(e) => {
                              e.target.src =
                                "https://placehold.co/64x48/111A2E/FFC800?text=Course";
                            }}
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-2 text-sm font-medium text-white">
                              {course.courseName}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              ID: {course._id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Instructor */}
                      <td className="px-6 py-4">
                        {course.instructor ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={
                                course.instructor.image ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  `${course.instructor.firstName} ${course.instructor.lastName}`
                                )}&background=14243B&color=FFC800`
                              }
                              alt=""
                              className="h-8 w-8 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm text-white">
                                {course.instructor.firstName}{" "}
                                {course.instructor.lastName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {course.instructor.email}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">Unknown</span>
                        )}
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {course.category?.length > 0 ? (
                            course.category.slice(0, 2).map((cat) => (
                              <span
                                key={cat._id}
                                className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300"
                              >
                                {cat.categoryName}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                          {course.category?.length > 2 && (
                            <span className="text-xs text-slate-500">
                              +{course.category.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-6 py-4 text-sm font-semibold text-white">
                        ₹{Number(course.price).toLocaleString("en-IN")}
                      </td>

                      {/* Students */}
                      <td className="px-6 py-4 text-sm text-slate-300">
                        {course.enrollmentCount || 0}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                            statusStyles[course.status] ||
                            "border-white/10 text-slate-400"
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>

                      {/* Created */}
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {formatDate(course.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/courses/${course._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View course"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:border-blue-400/30 hover:text-blue-400"
                          >
                            <Eye size={15} />
                          </Link>

                          <button
                            onClick={() => handleToggleStatus(course)}
                            disabled={togglingId === course._id}
                            title={
                              course.status === "Published"
                                ? "Unpublish course"
                                : "Publish course"
                            }
                            className={`rounded-lg border p-2.5 transition disabled:opacity-50 ${
                              course.status === "Published"
                                ? "border-green-400/20 text-green-400 hover:border-yellow-400/30 hover:text-yellow-400"
                                : "border-white/10 text-slate-400 hover:border-green-400/30 hover:text-green-400"
                            }`}
                          >
                            {togglingId === course._id ? (
                              <RefreshCw size={15} className="animate-spin" />
                            ) : course.status === "Published" ? (
                              <ToggleRight size={15} />
                            ) : (
                              <ToggleLeft size={15} />
                            )}
                          </button>

                          <button
                            onClick={() => openDeleteModal(course)}
                            title="Delete course"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:border-red-400/30 hover:text-red-400"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-white/5 lg:hidden">
              {courses.map((course) => (
                <div key={course._id} className="space-y-4 p-5">
                  <div className="flex items-start gap-3">
                    <img
                      src={course.thumbnail}
                      alt={course.courseName}
                      className="h-14 w-20 rounded-lg object-cover"
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/80x56/111A2E/FFC800?text=Course";
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-semibold text-white">
                        {course.courseName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {course.instructor
                          ? `${course.instructor.firstName} ${course.instructor.lastName}`
                          : "Unknown instructor"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${
                          statusStyles[course.status] || "border-white/10 text-slate-400"
                        }`}
                      >
                        {course.status}
                      </span>

                      <span className="text-sm font-semibold text-white">
                        ₹{Number(course.price).toLocaleString("en-IN")}
                      </span>

                      <span className="text-xs text-slate-400">
                        {course.enrollmentCount || 0} students
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={`/courses/${course._id}`}
                        target="_blank"
                        className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-blue-400"
                      >
                        <Eye size={15} />
                      </Link>

                      <button
                        onClick={() => handleToggleStatus(course)}
                        disabled={togglingId === course._id}
                        className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                          course.status === "Published"
                            ? "border-green-400/20 text-green-400"
                            : "border-white/10 text-slate-400"
                        }`}
                      >
                        {togglingId === course._id ? (
                          <RefreshCw size={15} className="animate-spin" />
                        ) : course.status === "Published" ? (
                          <ToggleRight size={15} />
                        ) : (
                          <ToggleLeft size={15} />
                        )}
                      </button>

                      <button
                        onClick={() => openDeleteModal(course)}
                        className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && courses.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:border-yellow-400/30 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModal.open}
        loading={deleteModal.loading}
        title="Delete Course"
        description={`Are you sure you want to delete "${deleteModal.course?.courseName}"? This action is permanent and will remove all sections, lessons, and associated data.`}
        onConfirm={handleDeleteCourse}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default ManageCourses;
