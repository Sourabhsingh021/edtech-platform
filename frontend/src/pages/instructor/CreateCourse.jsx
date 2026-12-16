import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, X, LoaderCircle, BookOpen } from "lucide-react";
import toast from "react-hot-toast";

import { getAllCategories, createCourse } from "../../services/courseService";

const CreateCourse = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    courseName: "",
    courseDescription: "",
    price: "",
  });

  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch available categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getAllCategories();
        setCategories(response.data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load categories",
        );
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // Clean up preview URL when thumbnail changes or component unmounts
  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(thumbnail);
    setThumbnailPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [thumbnail]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Thumbnail must be smaller than 5 MB");
      e.target.value = "";
      return;
    }

    setThumbnail(file);
  };

  const removeThumbnail = () => {
    setThumbnail(null);

    const fileInput = document.getElementById("course-thumbnail");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.courseName.trim()) {
      return toast.error("Course name is required");
    }

    if (!formData.courseDescription.trim()) {
      return toast.error("Course description is required");
    }

    if (
      formData.price.trim() === "" ||
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) < 0
    ) {
      return toast.error("Enter a valid non-negative price");
    }

    if (selectedCategories.length === 0) {
      return toast.error("Select at least one category");
    }

    if (!thumbnail) {
      return toast.error("Course thumbnail is required");
    }

    try {
      setSubmitting(true);

      const courseData = new FormData();

      courseData.append("courseName", formData.courseName.trim());
      courseData.append("courseDescription", formData.courseDescription.trim());
      courseData.append("price", formData.price);
      courseData.append("categoryId", JSON.stringify(selectedCategories));
      courseData.append("thumbnail", thumbnail);

      const response = await createCourse(courseData);

      if (!response.success) {
        throw new Error(response.message || "Course creation failed");
      }

      toast.success("Course created successfully!");

      // For now, return to the instructor dashboard.
      // We'll connect this to the Course Builder in the next step.
      navigate("/instructor/dashboard");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to create course",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080F1D] p-4 text-white sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-yellow-400">
            <BookOpen size={20} />
            <span className="text-sm font-medium">Instructor Workspace</span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Create a New Course
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Add the basic information about your course. You'll add sections and
            lessons next.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Course Information */}
          <div className="rounded-2xl border border-slate-700/70 bg-[#111A2E] p-5 sm:p-7">
            <h2 className="mb-6 text-lg font-semibold">Course Information</h2>

            <div className="space-y-5">
              {/* Course Name */}
              <div>
                <label
                  htmlFor="courseName"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Course Title <span className="text-red-400">*</span>
                </label>

                <input
                  id="courseName"
                  name="courseName"
                  type="text"
                  value={formData.courseName}
                  onChange={handleChange}
                  placeholder="e.g. Complete React Development"
                  maxLength={100}
                  className="w-full rounded-lg border border-slate-700 bg-[#080F1D] px-4 py-3 text-sm outline-none transition focus:border-yellow-400"
                />
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="courseDescription"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Course Description <span className="text-red-400">*</span>
                </label>

                <textarea
                  id="courseDescription"
                  name="courseDescription"
                  value={formData.courseDescription}
                  onChange={handleChange}
                  placeholder="Describe what students will learn in this course..."
                  rows={5}
                  maxLength={2000}
                  className="w-full resize-y rounded-lg border border-slate-700 bg-[#080F1D] px-4 py-3 text-sm outline-none transition focus:border-yellow-400"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {formData.courseDescription.length}/2000
                </p>
              </div>

              {/* Price */}
              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Course Price (₹) <span className="text-red-400">*</span>
                </label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 999"
                  className="w-full rounded-lg border border-slate-700 bg-[#080F1D] px-4 py-3 text-sm outline-none transition focus:border-yellow-400"
                />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="rounded-2xl border border-slate-700/70 bg-[#111A2E] p-5 sm:p-7">
            <h2 className="mb-2 text-lg font-semibold">Course Categories</h2>

            <p className="mb-5 text-sm text-slate-400">
              Select one or more categories for your course.
            </p>

            {loadingCategories ? (
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <LoaderCircle className="animate-spin" size={18} />
                Loading categories...
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-slate-400">
                No categories available. Please try again later.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {categories.map((category) => (
                  <label
                    key={category._id}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 transition ${
                      selectedCategories.includes(category._id)
                        ? "border-yellow-400 bg-yellow-400/10"
                        : "border-slate-700 bg-[#080F1D] hover:border-slate-500"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category._id)}
                      onChange={() => handleCategoryChange(category._id)}
                      className="h-4 w-4 accent-yellow-400"
                    />

                    <span className="text-sm font-medium">
                      {category.categoryName}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail */}
          <div className="rounded-2xl border border-slate-700/70 bg-[#111A2E] p-5 sm:p-7">
            <h2 className="mb-2 text-lg font-semibold">Course Thumbnail</h2>

            <p className="mb-5 text-sm text-slate-400">
              Upload an image that represents your course. Maximum size: 5 MB.
            </p>

            <input
              id="course-thumbnail"
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="hidden"
            />

            {thumbnailPreview ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-700">
                <img
                  src={thumbnailPreview}
                  alt="Course thumbnail preview"
                  className="h-56 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={removeThumbnail}
                  className="absolute right-3 top-3 rounded-full bg-black/70 p-2 text-white hover:bg-red-500"
                  aria-label="Remove thumbnail"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label
                htmlFor="course-thumbnail"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-600 bg-[#080F1D] px-5 py-10 text-center transition hover:border-yellow-400"
              >
                <ImagePlus size={36} className="mb-3 text-yellow-400" />

                <span className="font-medium">Click to upload thumbnail</span>

                <span className="mt-2 text-xs text-slate-500">
                  PNG, JPG or WEBP · Maximum 5 MB
                </span>
              </label>
            )}
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/instructor/dashboard")}
              disabled={submitting}
              className="rounded-lg border border-slate-600 px-6 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingCategories}
              className="flex items-center justify-center gap-2 rounded-lg bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <LoaderCircle size={18} className="animate-spin" />
              )}

              {submitting ? "Creating Course..." : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;
