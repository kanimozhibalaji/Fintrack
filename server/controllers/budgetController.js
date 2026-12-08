const pool = require("../config/db");

// GET all budgets
const getBudgets = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
        b.id,
        b.category_id,
        c.name AS category,
        b.amount_limit,
        b.period_start,
        b.created_at
       FROM budgets b
       JOIN categories c ON b.category_id = c.id
       WHERE b.user_id = $1
       ORDER BY b.period_start DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get budgets error:", error.message);
    res.status(500).json({ message: "Failed to fetch budgets" });
  }
};

// CREATE budget
const createBudget = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { category_id, amount_limit, period_start } = req.body;

    if (!category_id || !amount_limit || !period_start) {
      return res.status(400).json({
        message: "Category, amount and period start are required",
      });
    }

    if (!Number.isFinite(Number(amount_limit)) || Number(amount_limit) <= 0) {
      return res.status(400).json({
        message: "Budget amount must be greater than zero",
      });
    }

    const category = await pool.query(
      `SELECT id FROM categories
       WHERE id = $1 AND user_id = $2 AND type = 'expense'`,
      [category_id, userId]
    );

    if (category.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid expense category",
      });
    }

    const result = await pool.query(
      `INSERT INTO budgets
       (user_id, category_id, amount_limit, period_start)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [userId, category_id, amount_limit, period_start]
    );

    res.status(201).json({
      message: "Budget created successfully",
      budget: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A budget already exists for this category and period",
      });
    }

    console.error("Create budget error:", error.message);
    res.status(500).json({ message: "Failed to create budget" });
  }
};

// UPDATE budget
const updateBudget = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;
    const { category_id, amount_limit, period_start } = req.body;

    if (!category_id || !amount_limit || !period_start) {
      return res.status(400).json({
        message: "Category, amount and period start are required",
      });
    }

    if (!Number.isFinite(Number(amount_limit)) || Number(amount_limit) <= 0) {
      return res.status(400).json({
        message: "Budget amount must be greater than zero",
      });
    }

    const category = await pool.query(
      `SELECT id FROM categories
       WHERE id = $1 AND user_id = $2 AND type = 'expense'`,
      [category_id, userId]
    );

    if (category.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid expense category",
      });
    }

    const result = await pool.query(
      `UPDATE budgets
       SET category_id = $1,
           amount_limit = $2,
           period_start = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [category_id, amount_limit, period_start, id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({
      message: "Budget updated successfully",
      budget: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A budget already exists for this category and period",
      });
    }

    console.error("Update budget error:", error.message);
    res.status(500).json({ message: "Failed to update budget" });
  }
};

// DELETE budget
const deleteBudget = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM budgets
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Budget not found" });
    }

    res.json({ message: "Budget deleted successfully" });
  } catch (error) {
    console.error("Delete budget error:", error.message);
    res.status(500).json({ message: "Failed to delete budget" });
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};