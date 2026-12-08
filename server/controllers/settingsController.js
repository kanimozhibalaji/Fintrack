const pool = require("../config/db");

// GET user settings
const getSettings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT theme, currency, currency_symbol, notifications, date_format
       FROM settings
       WHERE user_id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Settings not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get settings error:", error.message);
    res.status(500).json({ message: "Failed to fetch settings" });
  }
};

// UPDATE user settings
const updateSettings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      theme,
      currency,
      currency_symbol,
      notifications,
      date_format,
    } = req.body;

    if (
      !["light", "dark"].includes(theme) ||
      !currency ||
      !currency_symbol ||
      typeof notifications !== "boolean" ||
      !["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].includes(date_format)
    ) {
      return res.status(400).json({
        message: "Please provide valid settings",
      });
    }

    const result = await pool.query(
      `INSERT INTO settings
        (user_id, theme, currency, currency_symbol, notifications, date_format)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id)
       DO UPDATE SET
         theme = EXCLUDED.theme,
         currency = EXCLUDED.currency,
         currency_symbol = EXCLUDED.currency_symbol,
         notifications = EXCLUDED.notifications,
         date_format = EXCLUDED.date_format,
         updated_at = CURRENT_TIMESTAMP
       RETURNING theme, currency, currency_symbol, notifications, date_format`,
      [
        userId,
        theme,
        currency,
        currency_symbol,
        notifications,
        date_format,
      ]
    );

    res.json({
      message: "Settings saved successfully",
      settings: result.rows[0],
    });
  } catch (error) {
    console.error("Update settings error:", error.message);
    res.status(500).json({ message: "Failed to update settings" });
  }
};

module.exports = {
  getSettings,
  updateSettings,
};