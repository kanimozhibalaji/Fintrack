const express = require("express");
const router = express.Router();
const authenticateToken = require("../Middleware/authMiddleWare");

const {
  registerUser,
  loginUser,
  changePassword,
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.put("/change-password", authenticateToken, changePassword);

module.exports = router;