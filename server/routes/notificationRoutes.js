
const router = require("express").Router();
const auth = require("../Middleware/authMiddleWare");

const {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
} = require("../controllers/notificationController");

router.use(auth);

router.get("/", listNotifications);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markRead);
router.delete("/:id", deleteNotification);

module.exports = router;
