import mongoose from "mongoose";
import { Category } from "../models/category.js";
import { Course } from "../models/course.js";

// ==========================================
// CREATE CATEGORY (ADMIN)
// ==========================================

export const createCategory = async (req, res) => {
  try {
    const { categoryName, description } = req.body;

    if (
      typeof categoryName !== "string" ||
      !categoryName.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name and description are required.",
      });
    }

    if (description.trim().length > 300) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 300 characters.",
      });
    }

    const existingCategory = await Category.findOne({
      categoryName: {
        $regex: `^${categoryName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists.",
      });
    }

    const category = await Category.create({
      categoryName: categoryName.trim(),
      description: description.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create category.",
    });
  }
};

// ==========================================
// GET ALL CATEGORIES
// ==========================================

export const getAllCategories = async (req, res) => {
  try {
    const allCategories = await Category.aggregate([
      {
        $project: {
          categoryName: 1,
          description: 1,
          coursesCount: {
            $size: { $ifNull: ["$courses", []] },
          },
          createdAt: 1,
          updatedAt: 1,
        },
      },
      {
        $sort: { categoryName: 1 },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Categories retrieved successfully.",
      data: allCategories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories.",
    });
  }
};

// ==========================================
// UPDATE CATEGORY (ADMIN)
// ==========================================

export const updateCategory = async (req, res) => {
  try {
    const { categoryId, categoryName, description } = req.body;

    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (
      typeof categoryName !== "string" ||
      !categoryName.trim() ||
      typeof description !== "string" ||
      !description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Category name and description are required.",
      });
    }

    if (description.trim().length > 300) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 300 characters.",
      });
    }

    const existingCategory = await Category.findOne({
      categoryName: {
        $regex: `^${categoryName.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
      _id: { $ne: categoryId },
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Another category with this name already exists.",
      });
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      categoryId,
      {
        categoryName: categoryName.trim(),
        description: description.trim(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: updatedCategory,
    });
  } catch (error) {
    console.error("Update category error:", error);

    return res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "Category name already exists."
          : "Failed to update category.",
    });
  }
};

// ==========================================
// DELETE CATEGORY (ADMIN)
// ==========================================

export const deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Remove the category reference from associated courses.
    await Course.updateMany(
      { category: categoryId },
      { $pull: { category: categoryId } }
    );

    await Category.findByIdAndDelete(categoryId);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete category.",
    });
  }
};