import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  Pencil,
  Trash2,
  X,
  BookOpen,
  Layers3,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from "../../services/adminService.js";

const initialForm = {
  categoryName: "",
  description: "",
};

const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(initialForm);

  const fetchCategories = async () => {
    try {
      setLoading(true);

      const response = await getAdminCategories();

      setCategories(response.data || []);
    } catch (error) {
      console.error("Fetch categories error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return categories.filter(
      (category) =>
        category.categoryName?.toLowerCase().includes(searchText) ||
        category.description?.toLowerCase().includes(searchText)
    );
  }, [categories, search]);

  const totalCourses = categories.reduce(
    (total, category) =>
      total + Number(category.coursesCount || 0),
    0
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);

    setForm({
      categoryName: category.categoryName || "",
      description: category.description || "",
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingCategory(null);
    setForm(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const categoryName = form.categoryName.trim();
    const description = form.description.trim();

    if (!categoryName || !description) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (description.length > 300) {
      toast.error("Description cannot exceed 300 characters.");
      return;
    }

    try {
      setSaving(true);

      if (editingCategory) {
        await updateAdminCategory({
          categoryId: editingCategory._id,
          categoryName,
          description,
        });

        toast.success("Category updated successfully.");
      } else {
        await createAdminCategory({
          categoryName,
          description,
        });

        toast.success("Category created successfully.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      setForm(initialForm);

      await fetchCategories();
    } catch (error) {
      console.error("Save category error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to save category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.categoryName}"?`
    );

    if (!confirmed) return;

    try {
      await deleteAdminCategory(category._id);

      toast.success("Category deleted successfully.");

      setCategories((previous) =>
        previous.filter((item) => item._id !== category._id)
      );
    } catch (error) {
      console.error("Delete category error:", error);

      toast.error(
        error.response?.data?.message ||
          "Unable to delete category."
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-yellow-400">
            MANAGEMENT
          </p>

          <h1 className="mt-2 text-3xl font-bold text-white">
            Categories
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Organize courses into meaningful learning categories.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-yellow-300"
        >
          <Plus size={19} />
          Add Category
        </button>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
              <FolderKanban size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Total Categories
              </p>

              <h2 className="mt-1 text-2xl font-bold text-white">
                {categories.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111A2E] p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-400">
              <BookOpen size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Course Assignments
              </p>

              <h2 className="mt-1 text-2xl font-bold text-white">
                {totalCourses}
              </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Category Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111A2E]">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-white">
              All Categories
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredCategories.length} categories found
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080F1D] px-4 py-3 focus-within:border-yellow-400/40">
            <Search size={18} className="text-slate-500" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 sm:w-52"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-yellow-400" />
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FolderKanban
              size={40}
              className="mx-auto text-slate-600"
            />

            <h3 className="mt-4 font-semibold text-white">
              {search ? "No categories found" : "No categories yet"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Create your first category to get started."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <thead className="bg-[#0D1728] text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">
                      Category
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Description
                    </th>

                    <th className="px-6 py-4 font-semibold">
                      Courses
                    </th>

                    <th className="px-6 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {filteredCategories.map((category) => (
                    <tr
                      key={category._id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
                            <Layers3 size={19} />
                          </div>

                          <span className="font-semibold text-white">
                            {category.categoryName}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-sm px-6 py-5 text-sm text-slate-400">
                        <p className="line-clamp-2">
                          {category.description || "No description"}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
                          {category.coursesCount || 0} Courses
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEditModal(category)}
                            title="Edit category"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:border-yellow-400/30 hover:text-yellow-400"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => handleDelete(category)}
                            title="Delete category"
                            className="rounded-lg border border-white/10 p-2.5 text-slate-400 transition hover:border-red-400/30 hover:text-red-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {filteredCategories.map((category) => (
                <div
                  key={category._id}
                  className="rounded-xl border border-white/10 bg-[#0D1728] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400/10 text-yellow-400">
                        <Layers3 size={19} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-white">
                          {category.categoryName}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {category.coursesCount || 0} courses
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditModal(category)}
                        className="rounded-lg p-2 text-slate-400 hover:text-yellow-400"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => handleDelete(category)}
                        className="rounded-lg p-2 text-slate-400 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-slate-400">
                    {category.description || "No description"}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111A2E] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingCategory
                    ? "Edit Category"
                    : "Create Category"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Enter the category information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Category Name
                </label>

                <input
                  type="text"
                  name="categoryName"
                  value={form.categoryName}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="e.g. Web Development"
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#080F1D] px-4 py-3 text-sm text-white outline-none transition focus:border-yellow-400/50"
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between">
                  <label className="text-sm font-medium text-slate-300">
                    Description
                  </label>

                  <span className="text-xs text-slate-500">
                    {form.description.length}/300
                  </span>
                </div>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={300}
                  rows={4}
                  placeholder="Describe what this category covers..."
                  required
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#080F1D] px-4 py-3 text-sm text-white outline-none transition focus:border-yellow-400/50"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 p-6">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editingCategory
                    ? "Save Changes"
                    : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ManageCategories;