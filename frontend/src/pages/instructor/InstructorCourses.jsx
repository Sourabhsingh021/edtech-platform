import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  IndianRupee,
  X,
  Upload,
  Image,
  LoaderCircle,
  GraduationCap,
  Layers,
} from "lucide-react";

import {
  getInstructorCourses,
  getAllCategories,
  updateCourse,
  deleteCourse,
} from "../../services/courseService";

const InstructorCourses = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [editingCourse, setEditingCourse] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [editForm, setEditForm] = useState({
    courseName: "",
    courseDescription: "",
    price: "",
    categoryId: [],
    thumbnail: null,
  });

  const [thumbnailPreview, setThumbnailPreview] = useState("");

  // Fetch instructor courses
  const fetchCourses = async () => {
    try {
      setLoading(true);

      const response = await getInstructorCourses();

      if (response.success) {
        setCourses(response.data || []);
      } else {
        toast.error(response.message || "Unable to fetch courses");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch instructor courses"
      );
    } finally {
      setLoading(false);
    }
  };
console.log(courses)
  // Fetch categories
  const fetchCategories = async () => {
    try {
      const response = await getAllCategories();

      if (response.success) {
        setCategories(response.data || []);
      }
    } catch (error) {
      toast.error("Failed to fetch categories");
    }
  };
  console.log(categories)
  useEffect(() => {
    fetchCourses();
    fetchCategories();
  }, []);

  // Open edit modal
  const handleEditClick = (course) => {
    setEditingCourse(course);

    setEditForm({
      courseName: course.courseName || "",
      courseDescription: course.courseDescription || "",
      price: String(course.price ?? ""),
      categoryId: course.category?.map((cat) => cat._id) || [],
      thumbnail: null,
    });

    setThumbnailPreview(course.thumbnail || "");
  };

  // Close edit modal
  const handleCloseEdit = () => {
    setEditingCourse(null);

    setEditForm({
      courseName: "",
      courseDescription: "",
      price: "",
      categoryId: [],
      thumbnail: null,
    });

    setThumbnailPreview("");
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle category selection
  const handleCategoryChange = (categoryId) => {
    setEditForm((prev) => {
      const alreadySelected = prev.categoryId.includes(categoryId);

      return {
        ...prev,
        categoryId: alreadySelected
          ? prev.categoryId.filter((id) => id !== categoryId)
          : [...prev.categoryId, categoryId],
      };
    });
  };

  // Handle thumbnail
  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    setEditForm((prev) => ({
      ...prev,
      thumbnail: file,
    }));

    setThumbnailPreview(URL.createObjectURL(file));
  };

  // Update course
  const handleUpdateCourse = async (e) => {
    e.preventDefault();

    if (!editForm.courseName.trim()) {
      toast.error("Course name is required");
      return;
    }

    if (!editForm.courseDescription.trim()) {
      toast.error("Course description is required");
      return;
    }

    if (
      editForm.price.trim() === "" ||
      !Number.isFinite(Number(editForm.price)) ||
      Number(editForm.price) < 0
    ) {
      toast.error("Enter a valid course price");
      return;
    }

    if (editForm.categoryId.length === 0) {
      toast.error("Select at least one category");
      return;
    }

    const formData = new FormData();

    formData.append("courseId", editingCourse._id);
    formData.append("courseName", editForm.courseName.trim());
    formData.append(
      "courseDescription",
      editForm.courseDescription.trim()
    );
    formData.append("price", editForm.price);
    formData.append(
      "categoryId",
      JSON.stringify(editForm.categoryId)
    );

    if (editForm.thumbnail) {
      formData.append("thumbnail", editForm.thumbnail);
    }

    try {
      setUpdating(true);

      const response = await updateCourse(formData);

      if (response.success) {
        toast.success("Course updated successfully");

        handleCloseEdit();
        await fetchCourses();
      } else {
        toast.error(response.message || "Unable to update course");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update course"
      );
    } finally {
      setUpdating(false);
    }
  };

  // Delete course
  const handleDeleteCourse = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.courseName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(course._id);

      const response = await deleteCourse(course._id);

      if (response.success) {
        toast.success(response.message || "Course deleted successfully");

        setCourses((prev) =>
          prev.filter((item) => item._id !== course._id)
        );
      } else {
        toast.error(response.message || "Unable to delete course");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete course"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Filter courses
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.courseName
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "All" ||
      course.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Statistics
  const totalCourses = courses.length;

  const publishedCourses = courses.filter(
    (course) => course.status === "Published"
  ).length;

  const draftCourses = courses.filter(
    (course) => course.status === "Draft"
  ).length;

  const totalStudents = courses.reduce(
    (total, course) =>
      total + (course.studentEnrolled?.length || 0),
    0
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={36}
            className="mx-auto mb-3 animate-spin text-yellow-400"
          />

          <p className="text-gray-400">Loading your courses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080F1D] px-4 py-8 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2 text-yellow-400">
              <GraduationCap size={21} />

              <span className="text-sm font-medium">
                Instructor Workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">
              My Courses
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Manage, edit and track all your courses.
            </p>
          </div>

          <button
            onClick={() => navigate("/instructor/create-course")}
            className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-yellow-300"
          >
            <Plus size={19} />
            Create New Course
          </button>

        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            icon={<BookOpen size={22} />}
            label="Total Courses"
            value={totalCourses}
            color="blue"
          />

          <StatCard
            icon={<GraduationCap size={22} />}
            label="Published"
            value={publishedCourses}
            color="green"
          />

          <StatCard
            icon={<Layers size={22} />}
            label="Drafts"
            value={draftCourses}
            color="yellow"
          />

          <StatCard
            icon={<Users size={22} />}
            label="Total Students"
            value={totalStudents}
            color="purple"
          />

        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-700/70 bg-[#111A2E] p-4 sm:flex-row">

          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search your courses..."
              className="w-full rounded-xl border border-slate-700 bg-[#080F1D] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-yellow-400"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#080F1D] px-4 py-3 text-sm text-white outline-none focus:border-yellow-400"
          >
            <option value="All">All Courses</option>
            <option value="Draft">Draft</option>
            <option value="Published">Published</option>
          </select>

        </div>

        {/* Course List */}
        {filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-[#111A2E] px-5 py-16 text-center">

            <BookOpen
              size={45}
              className="mx-auto mb-4 text-slate-600"
            />

            <h2 className="text-xl font-semibold">
              {courses.length === 0
                ? "You haven't created any courses yet"
                : "No matching courses found"}
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              {courses.length === 0
                ? "Create your first course and start sharing your knowledge."
                : "Try changing your search or filter."}
            </p>

            {courses.length === 0 && (
              <button
                onClick={() => navigate("/instructor/create-course")}
                className="mt-6 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-950 hover:bg-yellow-300"
              >
                Create Your First Course
              </button>
            )}

          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredCourses.map((course) => (
              <div
                key={course._id}
                className="group overflow-hidden rounded-2xl border border-slate-700/70 bg-[#111A2E] transition hover:-translate-y-1 hover:border-slate-500"
              >

                {/* Thumbnail */}
                <div className="relative h-48 overflow-hidden bg-slate-800">

                  <img
                    src={course.thumbnail}
                    alt={course.courseName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      course.status === "Published"
                        ? "bg-green-500/15 text-green-400"
                        : "bg-yellow-500/15 text-yellow-400"
                    }`}
                  >
                    {course.status}
                  </span>

                </div>

                {/* Course Details */}
                <div className="space-y-4 p-5">

                  <div>
                    <h3 className="line-clamp-1 text-lg font-semibold">
                      {course.courseName}
                    </h3>

                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">
                      {course.courseDescription}
                    </p>
                  </div>

                  {/* Categories */}
                  <div className="flex min-h-7 flex-wrap gap-2">
                    {course.category?.map((category) => (
                      <span
                        key={category._id}
                        className="rounded-md bg-blue-500/10 px-2 py-1 text-xs text-blue-400"
                      >
                        {category.categoryName}
                      </span>
                    ))}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center justify-between border-y border-slate-700/70 py-3">

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <IndianRupee size={16} className="text-yellow-400" />
                      {course.price}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Users size={16} className="text-blue-400" />
                      {course.studentEnrolled?.length || 0} Students
                    </div>

                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-3">

                    <button
                      onClick={() =>
                        navigate(
                          `/instructor/course-builder/${course._id}`
                        )
                      }
                      className="flex items-center justify-center gap-2 rounded-lg bg-blue-500/10 px-3 py-2.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
                    >
                      <Layers size={16} />
                      Curriculum
                    </button>

                    <button
                      onClick={() => handleEditClick(course)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-yellow-500/10 px-3 py-2.5 text-sm font-medium text-yellow-400 transition hover:bg-yellow-500/20"
                    >
                      <Edit size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteCourse(course)}
                      disabled={deletingId === course._id}
                      className="col-span-2 flex items-center justify-center gap-2 rounded-lg bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      {deletingId === course._id ? (
                        <LoaderCircle
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}

                      {deletingId === course._id
                        ? "Deleting..."
                        : "Delete Course"}
                    </button>

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </div>

      {/* Edit Course Modal */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">

          <div className="my-8 w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#111A2E]">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-700 p-5">

              <div>
                <h2 className="text-xl font-semibold">
                  Edit Course
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Update your course information.
                </p>
              </div>

              <button
                onClick={handleCloseEdit}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={21} />
              </button>

            </div>

            {/* Edit Form */}
            <form
              onSubmit={handleUpdateCourse}
              className="space-y-5 p-5"
            >

              {/* Course Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Course Name
                </label>

                <input
                  type="text"
                  name="courseName"
                  value={editForm.courseName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-700 bg-[#080F1D] px-4 py-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Course Description
                </label>

                <textarea
                  name="courseDescription"
                  value={editForm.courseDescription}
                  onChange={handleChange}
                  rows={4}
                  required
                  className="w-full resize-none rounded-xl border border-slate-700 bg-[#080F1D] px-4 py-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              {/* Price */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Price (₹)
                </label>

                <input
                  type="number"
                  name="price"
                  value={editForm.price}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-[#080F1D] px-4 py-3 text-white outline-none focus:border-yellow-400"
                />
              </div>

              {/* Categories */}
              <div>
                <label className="mb-3 block text-sm font-medium text-slate-300">
                  Course Categories
                </label>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-700 bg-[#080F1D] p-4 sm:grid-cols-3">

                  {categories.map((category) => (
                    <label
                      key={category._id}
                      className="flex cursor-pointer items-center gap-2 text-sm text-slate-300"
                    >
                      <input
                        type="checkbox"
                        checked={editForm.categoryId.includes(
                          category._id
                        )}
                        onChange={() =>
                          handleCategoryChange(category._id)
                        }
                        className="h-4 w-4 accent-yellow-400"
                      />

                      {category.name}
                    </label>
                  ))}

                </div>
              </div>

              {/* Thumbnail */}
              <div>
                <label className="mb-3 block text-sm font-medium text-slate-300">
                  Course Thumbnail
                </label>

                {thumbnailPreview && (
                  <img
                    src={thumbnailPreview}
                    alt="Course thumbnail preview"
                    className="mb-3 h-40 w-full rounded-xl object-cover"
                  />
                )}

                <label
                  htmlFor="editThumbnail"
                  className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-700 bg-[#080F1D] p-5 text-sm text-slate-400 transition hover:border-yellow-400 hover:text-yellow-400"
                >
                  <Image size={22} />

                  <span>
                    {editForm.thumbnail
                      ? editForm.thumbnail.name
                      : "Choose a new thumbnail (optional)"}
                  </span>

                  <Upload size={18} />

                  <input
                    id="editThumbnail"
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-700 pt-5 sm:flex-row">

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={updating}
                  className="rounded-xl border border-slate-600 px-6 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:opacity-50"
                >
                  {updating && (
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                  )}

                  {updating ? "Updating..." : "Save Changes"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};


// Statistics Card
const StatCard = ({ icon, label, value, color }) => {
  const colors = {
    blue: "bg-blue-500/10 text-blue-400",
    green: "bg-green-500/10 text-green-400",
    yellow: "bg-yellow-500/10 text-yellow-400",
    purple: "bg-purple-500/10 text-purple-400",
  };

  return (
    <div className="rounded-2xl border border-slate-700/70 bg-[#111A2E] p-5">

      <div className="flex items-center justify-between">

        <div>
          <p className="text-sm text-slate-400">
            {label}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-white">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>

      </div>
    </div>
  );
};

export default InstructorCourses;