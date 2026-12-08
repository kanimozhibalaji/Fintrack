const pool = require("../config/db");

// GET ALL CATEGORIES
const getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, type, color, created_at
       FROM categories
       WHERE user_id = $1
       ORDER BY name ASC`,
      [req.user.userId]
    );

    res.status(200).json({
      message: "Categories fetched successfully",
      categories: result.rows,
    });
  } catch (error) {
    console.error("Get categories error:", error.message);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

// CREATE CATEGORY
const createCategory = async (req, res) => {
  const { name, type, color } = req.body;

  if (!name || !type) {
    return res.status(400).json({
      message: "Category name and type are required",
    });
  }

  const cleanName = name.trim();
  const cleanType = type.toLowerCase();

  if (!cleanName) {
    return res.status(400).json({
      message: "Category name cannot be empty",
    });
  }

  if (!["income", "expense"].includes(cleanType)) {
    return res.status(400).json({
      message: "Type must be income or expense",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO categories (user_id, name, type, color)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, type, color, created_at`,
      [req.user.userId, cleanName, cleanType, color || "#64748b"]
    );

    res.status(201).json({
      message: "Category created successfully",
      category: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "This category already exists",
      });
    }

    console.error("Create category error:", error.message);
    res.status(500).json({ message: "Failed to create category" });
  }
};

// UPDATE CATEGORY
const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, type, color } = req.body;

  if (!name || !type) {
    return res.status(400).json({
      message: "Category name and type are required",
    });
  }

  const cleanName = name.trim();
  const cleanType = type.toLowerCase();

  if (!cleanName || !["income", "expense"].includes(cleanType)) {
    return res.status(400).json({
      message: "Enter a valid category name and type",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE categories
       SET name = $1, type = $2, color = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id, name, type, color, created_at`,
      [
        cleanName,
        cleanType,
        color || "#64748b",
        id,
        req.user.userId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category updated successfully",
      category: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "This category already exists",
      });
    }

    console.error("Update category error:", error.message);
    res.status(500).json({ message: "Failed to update category" });
  }
};

// DELETE CATEGORY
const deleteCategory = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM categories
       WHERE id = $1 AND user_id = $2
       RETURNING id, name`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category deleted successfully",
      category: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23503") {
      return res.status(409).json({
        message: "This category is already used by transactions or budgets and cannot be deleted.",
      });
    }

    console.error("Delete category error:", error.message);
    res.status(500).json({ message: "Failed to delete category" });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};