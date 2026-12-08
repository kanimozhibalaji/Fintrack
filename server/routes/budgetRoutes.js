const express = require("express");
const router = express.Router();

const authenticateToken = require("../Middleware/authMiddleWare");

const {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
} = require("../controllers/budgetController");

router.use(authenticateToken);

router.get("/", getBudgets);
router.post("/", createBudget);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);

module.exports = router;