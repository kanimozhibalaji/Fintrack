const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleWare");

const {
  getSettings,
  updateSettings,
} = require("../controllers/settingsController");

router.use(authenticateToken);

router.get("/", getSettings);
router.put("/", updateSettings);

module.exports = router;