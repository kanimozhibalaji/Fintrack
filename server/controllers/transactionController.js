const pool = require("../config/db");

// GET ALL TRANSACTIONS
const getTransactions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          t.id,
          t.title,
          t.amount,
          t.type,
          t.transaction_date,
          t.notes,
          t.category_id,
          c.name AS category
       FROM transactions t
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = $1
       ORDER BY t.transaction_date DESC, t.id DESC`,
      [req.user.userId]
    );

    res.status(200).json({
      message: "Transactions fetched successfully",
      transactions: result.rows,
    });
  } catch (error) {
    console.error("Get transactions error:", error.message);
    res.status(500).json({
      message: "Failed to fetch transactions",
    });
  }
};

// CREATE TRANSACTION
const createTransaction = async (req, res) => {
  const {
    title,
    amount,
    type,
    category_id,
    transaction_date,
    notes,
  } = req.body;

  if (!title || !amount || !type || !transaction_date) {
    return res.status(400).json({
      message: "Title, amount, type and date are required",
    });
  }

  const cleanTitle = title.trim();
  const cleanType = type.toLowerCase();
  const numericAmount = Number(amount);

  if (!cleanTitle || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      message: "Enter a valid title and positive amount",
    });
  }

  if (!["income", "expense"].includes(cleanType)) {
    return res.status(400).json({
      message: "Type must be income or expense",
    });
  }

  try {
    // Ensure category belongs to this user and matches transaction type
    if (category_id) {
      const categoryResult = await pool.query(
        `SELECT id FROM categories
         WHERE id = $1 AND user_id = $2 AND type = $3`,
        [category_id, req.user.userId, cleanType]
      );

      if (categoryResult.rows.length === 0) {
        return res.status(400).json({
          message: "Invalid category for this transaction",
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO transactions
       (user_id, category_id, title, amount, type, transaction_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        req.user.userId,
        category_id || null,
        cleanTitle,
        numericAmount,
        cleanType,
        transaction_date,
        notes || null,
      ]
    );

    res.status(201).json({
      message: "Transaction created successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    console.error("Create transaction error:", error.message);
    res.status(500).json({
      message: "Failed to create transaction",
    });
  }
};

// UPDATE TRANSACTION
const updateTransaction = async (req, res) => {
  const { id } = req.params;

  const {
    title,
    amount,
    type,
    category_id,
    transaction_date,
    notes,
  } = req.body;

  if (!title || !amount || !type || !transaction_date) {
    return res.status(400).json({
      message: "Title, amount, type and date are required",
    });
  }

  const cleanTitle = title.trim();
  const cleanType = type.toLowerCase();
  const numericAmount = Number(amount);

  if (!cleanTitle || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    return res.status(400).json({
      message: "Enter a valid title and positive amount",
    });
  }

  if (!["income", "expense"].includes(cleanType)) {
    return res.status(400).json({
      message: "Type must be income or expense",
    });
  }

  try {
    if (category_id) {
      const categoryResult = await pool.query(
        `SELECT id FROM categories
         WHERE id = $1 AND user_id = $2 AND type = $3`,
        [category_id, req.user.userId, cleanType]
      );

      if (categoryResult.rows.length === 0) {
        return res.status(400).json({
          message: "Invalid category for this transaction",
        });
      }
    }

    const result = await pool.query(
      `UPDATE transactions
       SET title = $1,
           amount = $2,
           type = $3,
           category_id = $4,
           transaction_date = $5,
           notes = $6
       WHERE id = $7 AND user_id = $8
       RETURNING *`,
      [
        cleanTitle,
        numericAmount,
        cleanType,
        category_id || null,
        transaction_date,
        notes || null,
        id,
        req.user.userId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction updated successfully",
      transaction: result.rows[0],
    });
  } catch (error) {
    console.error("Update transaction error:", error.message);
    res.status(500).json({
      message: "Failed to update transaction",
    });
  }
};

// DELETE TRANSACTION
const deleteTransaction = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `DELETE FROM transactions
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction deleted successfully",
    });
  } catch (error) {
    console.error("Delete transaction error:", error.message);
    res.status(500).json({
      message: "Failed to delete transaction",
    });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};