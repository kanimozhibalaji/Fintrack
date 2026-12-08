const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleWare");

const {
  getSubscription,
  updateSubscription,
} = require("../controllers/subcriptionController");

router.use(authenticateToken);

router.get("/", getSubscription);
router.put("/", updateSubscription);

module.exports = router;