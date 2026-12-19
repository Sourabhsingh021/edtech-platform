import { Pencil, Trash2 } from "lucide-react";
import Rating from "./Rating";

const ReviewCard = ({
  review,
  currentUserId,
  onEdit,
  onDelete,
}) => {
  if (!review) return null;

  const reviewer = review.user;

  const reviewerName = reviewer
    ? `${reviewer.firstName || ""} ${reviewer.lastName || ""}`.trim()
    : "Student";

  const isOwner =
    currentUserId &&
    reviewer?._id &&
    String(currentUserId) === String(reviewer._id);

  const formattedDate = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  return (
    <article className="border-b border-white/10 py-6 last:border-b-0">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {reviewer?.image ? (
            <img
              src={reviewer.image}
              alt={reviewerName}
              className="h-11 w-11 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-yellow-400/10 font-semibold text-yellow-400">
              {reviewerName.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <h4 className="font-semibold text-white">
              {reviewerName || "Student"}
            </h4>

            <p className="mt-1 text-xs text-slate-500">
              {formattedDate}
            </p>
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(review)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-yellow-400/10 hover:text-yellow-400"
                aria-label="Edit review"
                title="Edit review"
              >
                <Pencil size={16} />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(review._id)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                aria-label="Delete review"
                title="Delete review"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <Rating rating={review.rating} size={16} />
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-300">
        {review.review}
      </p>
    </article>
  );
};

export default ReviewCard;