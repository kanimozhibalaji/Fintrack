
const pool = require("../config/db");

// Get notifications for the logged-in user
const listNotifications = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, message, type, is_read, created_at
       FROM notifications
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.user.userId]
    );

    res.json({ notifications: result.rows });
  } catch (error) {
    console.error("List notifications error:", error.message);
    res.status(500).json({
      message: "Unable to load notifications",
    });
  }
};

// Mark one notification as read
const markRead = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.userId]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({ message: "Notification marked as read" });
  } catch (error) {
    console.error("Mark notification read error:", error.message);
    res.status(500).json({
      message: "Unable to update notification",
    });
  }
};

// Mark all notifications as read
const markAllRead = async (req, res) => {
  try {
    await pool.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = $1 AND is_read = FALSE`,
      [req.user.userId]
    );

    res.json({
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error.message);
    res.status(500).json({
      message: "Unable to update notifications",
    });
  }
};

// Delete one notification belonging to the logged-in user
const deleteNotification = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM notifications
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.userId]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({ message: "Notification deleted" });
  } catch (error) {
    console.error("Delete notification error:", error.message);
    res.status(500).json({
      message: "Unable to delete notification",
    });
  }
};

module.exports = {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
};
