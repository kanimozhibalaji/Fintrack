const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleWare");
const {
  getChatHistory,
  clearChatHistory,
  sendChatMessage,
} = require("../controllers/aiController");

router.use(authenticateToken);

router.get("/history", getChatHistory);
router.delete("/history", clearChatHistory);
router.post("/chat", sendChatMessage);

module.exports = router;
