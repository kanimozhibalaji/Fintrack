const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleWare");

const {
  getRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
} = require("../controllers/recurringController");

router.use(authenticateToken);

router.get("/", getRecurring);
router.post("/", createRecurring);
router.put("/:id", updateRecurring);
router.delete("/:id", deleteRecurring);

module.exports = router;