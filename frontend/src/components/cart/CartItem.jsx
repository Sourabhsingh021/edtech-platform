import { Trash2, BookOpen } from "lucide-react";

const CartItem = ({ course, onRemove }) => {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#111A2E] p-4 sm:flex-row sm:items-center">

      {/* Course Thumbnail */}
      <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-[#172A45] sm:w-44">
        <img
          src={course.thumbnail}
          alt={course.courseName}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Course Information */}
      <div className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">
            {course.courseName}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm text-slate-400">
            {course.courseDescription}
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <BookOpen size={15} />
            {course.courseContent?.length || 0} Sections
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xl font-bold text-yellow-400">
            ₹{Number(course.price || 0).toLocaleString("en-IN")}
          </p>

          <button
            type="button"
            onClick={() => onRemove(course._id)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
          >
            <Trash2 size={16} />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
