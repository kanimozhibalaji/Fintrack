
const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authenticateToken = require("../Middleware/authMiddleWare");

// GET logged-in user's profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, date_of_birth, location, created_at
       FROM users
       WHERE id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error("Profile fetch error:", error.message);
    res.status(500).json({ message: "Unable to fetch profile" });
  }
});

// UPDATE logged-in user's profile
router.put("/profile", authenticateToken, async (req, res) => {
  try {
    const { name, email, phone, dateOfBirth, location } = req.body;

    if (!name?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1,
           email = $2,
           phone = $3,
           date_of_birth = $4,
           location = $5
       WHERE id = $6
       RETURNING id, name, email, phone, date_of_birth, location, created_at`,
      [
        name.trim(),
        email.trim().toLowerCase(),
        phone || null,
        dateOfBirth || null,
        location || null,
        req.user.userId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile updated successfully",
      user: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "This email address is already registered",
      });
    }

    console.error("Profile update error:", error.message);
    res.status(500).json({ message: "Unable to update profile" });
  }
});

module.exports = router;
