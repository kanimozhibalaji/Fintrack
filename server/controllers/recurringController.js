const pool = require("../config/db");

// GET all recurring records
const getRecurring = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        r.*,
        c.name AS category
       FROM recurring r
       LEFT JOIN categories c ON r.category_id = c.id
       WHERE r.user_id = $1
       ORDER BY r.next_date ASC`,
      [req.user.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get recurring error:", error.message);
    res.status(500).json({ message: "Failed to fetch recurring records" });
  }
};

// CREATE recurring record
const createRecurring = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      title,
      amount,
      type,
      category_id,
      frequency,
      start_date,
      end_date,
      next_date,
      total_payments,
      payments_completed = 0,
      status = "active",
    } = req.body;

    if (!title || !amount || !type || !frequency || !start_date || !next_date) {
      return res.status(400).json({
        message: "Title, amount, type, frequency, start date and next date are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than zero" });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid transaction type" });
    }

    if (!["daily", "weekly", "monthly", "yearly"].includes(frequency)) {
      return res.status(400).json({ message: "Invalid frequency" });
    }

    if (!["active", "paused", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (category_id) {
      const category = await pool.query(
        `SELECT id FROM categories
         WHERE id = $1 AND user_id = $2 AND type = $3`,
        [category_id, userId, type]
      );

      if (category.rows.length === 0) {
        return res.status(400).json({ message: "Invalid category" });
      }
    }

    if (
      total_payments !== undefined &&
      total_payments !== null &&
      (!Number.isInteger(Number(total_payments)) || Number(total_payments) <= 0)
    ) {
      return res.status(400).json({
        message: "Total payments must be a positive whole number",
      });
    }

    if (
      !Number.isInteger(Number(payments_completed)) ||
      Number(payments_completed) < 0
    ) {
      return res.status(400).json({
        message: "Completed payments must be zero or greater",
      });
    }

    if (
      total_payments !== undefined &&
      total_payments !== null &&
      Number(payments_completed) > Number(total_payments)
    ) {
      return res.status(400).json({
        message: "Completed payments cannot exceed total payments",
      });
    }

    const result = await pool.query(
      `INSERT INTO recurring (
        user_id, category_id, title, amount, type, frequency,
        start_date, end_date, next_date, total_payments,
        payments_completed, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        userId,
        category_id || null,
        title.trim(),
        amount,
        type,
        frequency,
        start_date,
        end_date || null,
        next_date,
        total_payments || null,
        payments_completed,
        status,
      ]
    );

    res.status(201).json({
      message: "Recurring record created successfully",
      recurring: result.rows[0],
    });
  } catch (error) {
    console.error("Create recurring error:", error.message);
    res.status(500).json({ message: "Failed to create recurring record" });
  }
};

// UPDATE recurring record
const updateRecurring = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const {
      title,
      amount,
      type,
      category_id,
      frequency,
      start_date,
      end_date,
      next_date,
      total_payments,
      payments_completed,
      status,
    } = req.body;

    if (!title || !amount || !type || !frequency || !start_date || !next_date) {
      return res.status(400).json({
        message: "Required recurring fields are missing",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than zero" });
    }

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Invalid transaction type" });
    }

    if (!["daily", "weekly", "monthly", "yearly"].includes(frequency)) {
      return res.status(400).json({ message: "Invalid frequency" });
    }

    if (!["active", "paused", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (
      total_payments !== null &&
      total_payments !== undefined &&
      (!Number.isInteger(Number(total_payments)) || Number(total_payments) <= 0)
    ) {
      return res.status(400).json({ message: "Invalid total payments" });
    }

    if (
      !Number.isInteger(Number(payments_completed)) ||
      Number(payments_completed) < 0
    ) {
      return res.status(400).json({ message: "Invalid completed payments" });
    }

    if (
      total_payments !== null &&
      total_payments !== undefined &&
      Number(payments_completed) > Number(total_payments)
    ) {
      return res.status(400).json({
        message: "Completed payments cannot exceed total payments",
      });
    }

    if (category_id) {
      const category = await pool.query(
        `SELECT id FROM categories
         WHERE id = $1 AND user_id = $2 AND type = $3`,
        [category_id, userId, type]
      );

      if (category.rows.length === 0) {
        return res.status(400).json({ message: "Invalid category" });
      }
    }

    const result = await pool.query(
      `UPDATE recurring
       SET category_id = $1,
           title = $2,
           amount = $3,
           type = $4,
           frequency = $5,
           start_date = $6,
           end_date = $7,
           next_date = $8,
           total_payments = $9,
           payments_completed = $10,
           status = $11
       WHERE id = $12 AND user_id = $13
       RETURNING *`,
      [
        category_id || null,
        title.trim(),
        amount,
        type,
        frequency,
        start_date,
        end_date || null,
        next_date,
        total_payments || null,
        payments_completed,
        status,
        id,
        userId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recurring record not found" });
    }

    res.json({
      message: "Recurring record updated successfully",
      recurring: result.rows[0],
    });
  } catch (error) {
    console.error("Update recurring error:", error.message);
    res.status(500).json({ message: "Failed to update recurring record" });
  }
};

// DELETE recurring record
const deleteRecurring = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM recurring
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Recurring record not found" });
    }

    res.json({ message: "Recurring record deleted successfully" });
  } catch (error) {
    console.error("Delete recurring error:", error.message);
    res.status(500).json({ message: "Failed to delete recurring record" });
  }
};

module.exports = {
  getRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
};