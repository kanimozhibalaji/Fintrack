const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// REGISTER
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email and password are required",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: "Password must contain at least 8 characters",
    });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName) {
    return res.status(400).json({
      message: "Name cannot be empty",
    });
  }

  let client;

  try {
    client = await pool.connect();
    await client.query("BEGIN");

    const hashedPassword = await bcrypt.hash(password, 12);

    const userResult = await client.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [cleanName, cleanEmail, hashedPassword]
    );

    const user = userResult.rows[0];

    const defaultCategories = [
      ["Food", "expense"],
      ["Shopping", "expense"],
      ["Travel", "expense"],
      ["Health", "expense"],
      ["Bills", "expense"],
      ["Entertainment", "expense"],
      ["Education", "expense"],
      ["Other", "expense"],
      ["Salary", "income"],
      ["Business", "income"],
      ["Other Income", "income"],
    ];

    for (const [categoryName, type] of defaultCategories) {
      await client.query(
        `INSERT INTO categories (user_id, name, type)
         VALUES ($1, $2, $3)`,
        [user.id, categoryName, type]
      );
    }

    await client.query(
      "INSERT INTO settings (user_id) VALUES ($1)",
      [user.id]
    );

    await client.query(
      "INSERT INTO subscriptions (user_id) VALUES ($1)",
      [user.id]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Registration failed",
    });
  } finally {
    if (client) client.release();
  }
};

// LOGIN
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    // 1. Find user by email
    const result = await pool.query(
      `SELECT id, name, email, password
       FROM users
       WHERE email = $1`,
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = result.rows[0];

    // 2. Compare entered password with stored hash
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // 3. Generate JWT token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // 4. Send response
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};


// CHANGE PASSWORD (authenticated route)
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: "Current password and a new password of at least 8 characters are required" });
  }
  try {
    const result = await pool.query("SELECT password FROM users WHERE id = $1", [req.user.userId]);
    if (!result.rows.length) return res.status(404).json({ message: "User not found" });
    const valid = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!valid) return res.status(400).json({ message: "Current password is incorrect" });
    const hashed = await bcrypt.hash(newPassword, 12);
    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [hashed, req.user.userId]);
    return res.json({ message: "Password changed successfully. Please sign in again on other devices." });
  } catch (error) {
    console.error("Change password error:", error.message);
    return res.status(500).json({ message: "Unable to change password" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  changePassword,
};