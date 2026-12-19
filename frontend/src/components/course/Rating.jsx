import { Star } from "lucide-react";

const Rating = ({
  rating = 0,
  onChange,
  interactive = false,
  size = 18,
}) => {
  const roundedRating = Math.round(Number(rating) || 0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(value)}
          className={`${
            interactive ? "cursor-pointer transition hover:scale-110" : "cursor-default"
          }`}
          aria-label={`${value} star${value > 1 ? "s" : ""}`}
        >
          <Star
            size={size}
            className={`${
              value <= roundedRating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-transparent text-slate-600"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

export default Rating;