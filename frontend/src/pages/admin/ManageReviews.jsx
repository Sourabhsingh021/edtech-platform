import { useEffect, useState, useCallback } from "react";
import {
  MessageSquare,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Trash2,
  Star,
  Filter,
  X,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getAdminReviews,
  adminDeleteReview,
} from "../../services/adminService.js";

const PAGE_SIZE = 10;

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={14}
        className={
          star <= rating
            ? "fill-yellow-400 text-yellow-400"
            : "fill-slate-700 text-slate-700"
        }
      />
    ))}
  </div>
);

const ConfirmModal = ({ open, reviewText, onConfirm, onCancel, loading }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111A2E] p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-400/10 text-red-400">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h2 className="font-bold text-white">Delete Review</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Are you sure you want to delete this review? This action is
              permanent and cannot be undone.
            </p>
            {reviewText && (
              <p className="mt-3 line-clamp-2 rounded-lg bg-[#0D1728] p-3 text-xs italic text-slate-400">
                "{reviewText}"
              </p>
            )}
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
            {loading ? "Deleting..." : "Delete Review"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ManageReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalReviews: 0,
    pageSize: PAGE_SIZE,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    review: null,
    loading: false,
  });

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminReviews({
        page,
        limit: PAGE_SIZE,
        search,
        rating,
      });

      if (!response?.success) {
        throw new Error(response?.message || "Unable to fetch reviews");
      }

      setReviews(response.data.reviews || []);
      setPagination(response.data.pagination);
    } catch (err) {
      console.error("Fetch reviews error:", err);
      setError(
        err.response?.data?.message || err.message || "Unable to load reviews"
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, rating]);

  useEffect(() => {
    const delay = setTimeout(() => fetchReviews(), 350);
    return () => clearTimeout(delay);
  }, [fetchReviews]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleRatingChange = (value) => {
    setRating(value);
    setPage(1);
  };

  const openDeleteModal = (review) => {
    setDeleteModal({ open: true, review, loading: false });
  };

  const closeDeleteModal = () => {
    if (deleteModal.loading) return;
    setDeleteModal({ open: false, review: null, loading: false });
  };

  const handleDeleteReview = async () => {
    if (!deleteModal.review) return;

    try {
      setDeleteModal((prev) => ({ ...prev, loading: true }));

      const response = await adminDeleteReview(deleteModal.review._id);

      if (!response?.success) throw new Error(response?.message);

      toast.success("Review deleted successfully");
      setDeleteModal({ open: false, review: null, loading: false });

      setReviews((prev) => prev.filter((r) => r._id !== deleteModal.review._id));

      if (reviews.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchReviews();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Could not delete review"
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
        <p className="text-sm font-medium text-yellow-400">REVIEW MANAGEMENT</p>
        <h1 className="mt-2 text-3xl font-bold text-white">Manage Reviews</h1>
        <p className="mt-2 text-sm text-slate-400">
          Monitor and moderate course reviews on SkillBridge.
        </p>
      </section>

      {/* Summary */}
      <section className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
            <MessageSquare size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-400">Total Reviews</p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              {loading ? "..." : pagination.totalReviews}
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
            placeholder="Search by student name, course, or review text..."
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
            value={rating}
            onChange={(e) => handleRatingChange(e.target.value)}
            className="bg-transparent py-3 text-sm text-white outline-none"
          >
            <option value="all" className="bg-[#111A2E]">All Ratings</option>
            <option value="5" className="bg-[#111A2E]">5 Stars</option>
            <option value="4" className="bg-[#111A2E]">4 Stars</option>
            <option value="3" className="bg-[#111A2E]">3 Stars</option>
            <option value="2" className="bg-[#111A2E]">2 Stars</option>
            <option value="1" className="bg-[#111A2E]">1 Star</option>
          </select>
        </div>

        <button
          onClick={fetchReviews}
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

      {/* Reviews Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
        <div className="border-b border-white/10 p-5">
          <h2 className="font-semibold text-white">Course Reviews</h2>
          <p className="mt-1 text-xs text-slate-500">
            Showing {reviews.length} of {pagination.totalReviews} reviews
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw size={28} className="animate-spin text-yellow-400" />
            <p className="mt-4 text-sm text-slate-400">Loading reviews...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-20 text-center">
            <MessageSquare size={38} className="mx-auto text-slate-600" />
            <p className="mt-4 font-medium text-white">No reviews found</p>
            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or rating filter.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left">
                <thead className="border-b border-white/10 bg-[#14243B]">
                  <tr className="text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4 font-medium">Student</th>
                    <th className="px-6 py-4 font-medium">Course</th>
                    <th className="px-6 py-4 font-medium">Rating</th>
                    <th className="px-6 py-4 font-medium">Review</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {reviews.map((review) => (
                    <tr
                      key={review._id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      {/* Student */}
                      <td className="px-6 py-4">
                        {review.user ? (
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                review.user.image ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  `${review.user.firstName} ${review.user.lastName}`
                                )}&background=14243B&color=FFC800`
                              }
                              alt=""
                              className="h-9 w-9 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium text-white">
                                {review.user.firstName} {review.user.lastName}
                              </p>
                              <p className="text-xs text-slate-500">
                                {review.user.email}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">Unknown</span>
                        )}
                      </td>

                      {/* Course */}
                      <td className="px-6 py-4">
                        {review.course ? (
                          <div className="flex items-center gap-2">
                            {review.course.thumbnail && (
                              <img
                                src={review.course.thumbnail}
                                alt=""
                                className="h-9 w-12 rounded object-cover"
                              />
                            )}
                            <p className="line-clamp-2 text-sm text-slate-300">
                              {review.course.courseName}
                            </p>
                          </div>
                        ) : (
                          <span className="text-sm text-slate-500">
                            Unknown course
                          </span>
                        )}
                      </td>

                      {/* Rating */}
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <StarRating rating={review.rating} />
                          <span className="text-xs text-slate-500">
                            {review.rating}/5
                          </span>
                        </div>
                      </td>

                      {/* Review */}
                      <td className="max-w-xs px-6 py-4">
                        <p className="line-clamp-3 text-sm leading-6 text-slate-300">
                          {review.review}
                        </p>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 text-sm text-slate-400">
                        {formatDate(review.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex justify-end">
                          <button
                            onClick={() => openDeleteModal(review)}
                            title="Delete review"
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
              {reviews.map((review) => (
                <div key={review._id} className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {review.user && (
                        <img
                          src={
                            review.user.image ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              `${review.user.firstName} ${review.user.lastName}`
                            )}&background=14243B&color=FFC800`
                          }
                          alt=""
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {review.user
                            ? `${review.user.firstName} ${review.user.lastName}`
                            : "Unknown"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {review.user?.email}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => openDeleteModal(review)}
                      className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <StarRating rating={review.rating} />
                    <span className="text-xs text-slate-500">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm leading-6 text-slate-300 line-clamp-3">
                    {review.review}
                  </p>

                  {review.course && (
                    <p className="text-xs text-slate-500">
                      Course: {review.course.courseName}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {!loading && reviews.length > 0 && (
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
        reviewText={deleteModal.review?.review}
        onConfirm={handleDeleteReview}
        onCancel={closeDeleteModal}
      />
    </div>
  );
};

export default ManageReviews;
