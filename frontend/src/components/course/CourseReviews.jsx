import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import toast from "react-hot-toast";

import Rating from "./Rating.jsx";
import ReviewCard from "./ReviewCard.jsx";

import {
  getCourseReviews,
  getCourseRatingStats,
  getStudentCourseReview,
  createCourseReview,
  updateCourseReview,
  deleteCourseReview,
} from "../../services/courseService.js";

const EMPTY_DISTRIBUTION = {
  1: 0,
  2: 0,
  3: 0,
  4: 0,
  5: 0,
};

const CourseReviews = ({
  courseId,
  isAuthenticated = false,
  isStudent = false,
  currentUserId,
}) => {
  const [reviews, setReviews] = useState([]);

  const [stats, setStats] = useState({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { ...EMPTY_DISTRIBUTION },
  });

  const [myReview, setMyReview] = useState(null);

  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(false);

  // Fetch public reviews and rating statistics
  const loadReviews = useCallback(async () => {
    if (!courseId) return;

    try {
      setLoading(true);

      const [reviewsResponse, statsResponse] = await Promise.all([
        getCourseReviews(courseId, page, 10),
        getCourseRatingStats(courseId),
      ]);

      const reviewData = reviewsResponse.data || {};
      const statsData = statsResponse.data || {};

      setReviews(
        Array.isArray(reviewData.reviews) ? reviewData.reviews : []
      );

      setTotalPages(
        Math.max(1, Number(reviewData.pagination?.totalPages) || 1)
      );

      setStats({
        averageRating: Number(statsData.averageRating) || 0,
        totalReviews: Number(statsData.totalReviews) || 0,
        ratingDistribution: {
          ...EMPTY_DISTRIBUTION,
          ...(statsData.ratingDistribution &&
          typeof statsData.ratingDistribution === "object" &&
          !Array.isArray(statsData.ratingDistribution)
            ? statsData.ratingDistribution
            : {}),
        },
      });
    } catch (error) {
      console.error("Failed to load course reviews:", error);
      toast.error("Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [courseId, page]);

  // Fetch the logged-in student's review
  const loadMyReview = useCallback(async () => {
    if (!courseId || !isAuthenticated || !isStudent) {
      setMyReview(null);
      setRating(0);
      setReviewText("");
      return;
    }

    try {
      const response = await getStudentCourseReview(courseId);
      const review = response.data || null;

      setMyReview(review);

      if (review) {
        setRating(review.rating);
        setReviewText(review.review);
      } else {
        setRating(0);
        setReviewText("");
      }
    } catch (error) {
      console.error("Failed to load your review:", error);
    }
  }, [courseId, isAuthenticated, isStudent]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    loadMyReview();
  }, [loadMyReview]);

  // Submit or update a review
  const handleSubmitReview = async (e) => {
    e.preventDefault();

    if (!isAuthenticated || !isStudent) {
      toast.error("Only logged-in students can review courses.");
      return;
    }

    if (!rating) {
      toast.error("Please select a rating.");
      return;
    }

    const trimmedReview = reviewText.trim();

    if (!trimmedReview) {
      toast.error("Please write a review.");
      return;
    }

    if (trimmedReview.length > 500) {
      toast.error("Review cannot exceed 500 characters.");
      return;
    }

    try {
      setSubmitting(true);

      if (editing && myReview?._id) {
        await updateCourseReview(myReview._id, {
          rating,
          review: trimmedReview,
        });

        toast.success("Review updated successfully.");
      } else {
        await createCourseReview(courseId, {
          rating,
          review: trimmedReview,
        });

        toast.success("Review submitted successfully.");
      }

      setEditing(false);
      setPage(1);

      await loadMyReview();

      // Refresh public reviews and statistics
      const [reviewsResponse, statsResponse] = await Promise.all([
        getCourseReviews(courseId, 1, 10),
        getCourseRatingStats(courseId),
      ]);

      const reviewData = reviewsResponse.data || {};
      const statsData = statsResponse.data || {};

      setReviews(
        Array.isArray(reviewData.reviews) ? reviewData.reviews : []
      );

      setTotalPages(
        Math.max(1, Number(reviewData.pagination?.totalPages) || 1)
      );

      setStats({
        averageRating: Number(statsData.averageRating) || 0,
        totalReviews: Number(statsData.totalReviews) || 0,
        ratingDistribution: {
          ...EMPTY_DISTRIBUTION,
          ...(statsData.ratingDistribution &&
          typeof statsData.ratingDistribution === "object" &&
          !Array.isArray(statsData.ratingDistribution)
            ? statsData.ratingDistribution
            : {}),
        },
      });
    } catch (error) {
      console.error("Failed to submit review:", error);

      toast.error(
        error.response?.data?.message || "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Edit an existing review
  const handleEditReview = (review) => {
    setMyReview(review);
    setRating(review.rating);
    setReviewText(review.review);
    setEditing(true);

    const form = document.getElementById("course-review-form");

    if (form) {
      window.scrollTo({
        top: form.offsetTop - 120,
        behavior: "smooth",
      });
    }
  };

  // Delete an existing review
  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?"
    );

    if (!confirmed) return;

    try {
      await deleteCourseReview(reviewId);

      toast.success("Review deleted successfully.");

      setMyReview(null);
      setRating(0);
      setReviewText("");
      setEditing(false);

      await loadReviews();
    } catch (error) {
      console.error("Failed to delete review:", error);

      toast.error(
        error.response?.data?.message || "Unable to delete review."
      );
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditing(false);
    setRating(myReview?.rating || 0);
    setReviewText(myReview?.review || "");
  };

  // Get count for a particular star rating
  const getRatingCount = (value) => {
    return Number(stats.ratingDistribution?.[value]) || 0;
  };

  return (
    <section className="mt-12 border-t border-white/10 pt-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-yellow-400">
          Student Feedback
        </p>

        <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Course Reviews & Ratings
        </h2>
      </div>

      {/* Rating Summary */}
      <div className="grid gap-8 rounded-2xl border border-white/10 bg-[#111A2E] p-6 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center justify-center border-b border-white/10 pb-6 text-center md:border-b-0 md:border-r md:pb-0 md:pr-6">
          <h3 className="text-5xl font-bold text-white">
            {Number(stats.averageRating).toFixed(1)}
          </h3>

          <div className="mt-3">
            <Rating rating={stats.averageRating} size={21} />
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {stats.totalReviews}{" "}
            {stats.totalReviews === 1 ? "Review" : "Reviews"}
          </p>
        </div>

        {/* Rating Distribution */}
        <div className="flex flex-col justify-center gap-3">
          {[5, 4, 3, 2, 1].map((value) => {
            const count = getRatingCount(value);

            const percentage =
              stats.totalReviews > 0
                ? (count / stats.totalReviews) * 100
                : 0;

            return (
              <div key={value} className="flex items-center gap-3">
                <span className="w-12 text-sm text-slate-400">
                  {value} Star
                </span>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-yellow-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-8 text-right text-xs text-slate-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write Review */}
      {isAuthenticated && isStudent && (
        <div
          id="course-review-form"
          className="mt-8 rounded-2xl border border-white/10 bg-[#111A2E] p-6"
        >
          <h3 className="text-lg font-bold text-white">
            {editing
              ? "Update Your Review"
              : myReview
                ? "Your Review"
                : "Write a Review"}
          </h3>

          {myReview && !editing ? (
            <div className="mt-4">
              <p className="text-sm text-slate-400">
                You have already reviewed this course.
              </p>

              <ReviewCard
                review={myReview}
                currentUserId={currentUserId}
                onEdit={handleEditReview}
                onDelete={handleDeleteReview}
              />
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="mt-5">
              <label className="mb-3 block text-sm font-medium text-slate-300">
                Your Rating
              </label>

              <Rating
                rating={rating}
                onChange={setRating}
                interactive
                size={28}
              />

              <label
                htmlFor="reviewText"
                className="mb-2 mt-6 block text-sm font-medium text-slate-300"
              >
                Your Review
              </label>

              <textarea
                id="reviewText"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your learning experience..."
                rows={4}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-white/10 bg-[#080F1D] p-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-yellow-400/50"
              />

              <div className="mt-2 flex justify-end text-xs text-slate-500">
                {reviewText.length}/500
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={16} />

                  {submitting
                    ? "Submitting..."
                    : editing
                      ? "Update Review"
                      : "Submit Review"}
                </button>

                {editing && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* Reviews List */}
      <div className="mt-10">
        <div className="mb-5 flex items-center gap-2">
          <MessageSquare size={19} className="text-yellow-400" />

          <h3 className="text-xl font-bold text-white">
            Student Reviews
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-yellow-400/20 border-t-yellow-400" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111A2E] py-12 text-center">
            <MessageSquare
              size={35}
              className="mx-auto text-slate-500"
            />

            <h4 className="mt-4 font-semibold text-white">
              No reviews yet
            </h4>

            <p className="mt-2 text-sm text-slate-400">
              Be the first student to share your experience.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#111A2E] px-6">
            {reviews.map((review) => {
              const isOwner =
                currentUserId &&
                String(review.user?._id) === String(currentUserId);

              return (
                <ReviewCard
                  key={review._id}
                  review={review}
                  currentUserId={currentUserId}
                  onEdit={isOwner ? handleEditReview : undefined}
                  onDelete={isOwner ? handleDeleteReview : undefined}
                />
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-yellow-400/40 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-400">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:border-yellow-400/40 hover:text-yellow-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CourseReviews;