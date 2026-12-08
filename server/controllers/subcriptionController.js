const pool = require("../config/db");

// GET current subscription
const getSubscription = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT plan, billing_cycle, status, start_date, end_date
       FROM subscriptions
       WHERE user_id = $1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get subscription error:", error.message);
    res.status(500).json({
      message: "Failed to fetch subscription",
    });
  }
};

// UPDATE subscription plan (demo only)
const updateSubscription = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { plan, billing_cycle } = req.body;

    if (!["free", "pro", "premium"].includes(plan)) {
      return res.status(400).json({
        message: "Invalid subscription plan",
      });
    }

    if (!["monthly", "yearly"].includes(billing_cycle)) {
      return res.status(400).json({
        message: "Invalid billing cycle",
      });
    }

    const result = await pool.query(
      `INSERT INTO subscriptions
        (user_id, plan, billing_cycle, status, start_date, end_date)
       VALUES (
         $1, $2, $3, 'active', CURRENT_DATE,
         CASE WHEN $2 = 'free' THEN NULL
              WHEN $3 = 'monthly' THEN CURRENT_DATE + INTERVAL '1 month'
              ELSE CURRENT_DATE + INTERVAL '1 year'
         END
       )
       ON CONFLICT (user_id)
       DO UPDATE SET
         plan = EXCLUDED.plan,
         billing_cycle = EXCLUDED.billing_cycle,
         status = 'active',
         start_date = CURRENT_DATE,
         end_date = EXCLUDED.end_date,
         updated_at = CURRENT_TIMESTAMP
       RETURNING plan, billing_cycle, status, start_date, end_date`,
      [userId, plan, billing_cycle]
    );

    res.json({
      message: "Subscription updated successfully (demo mode)",
      subscription: result.rows[0],
    });
  } catch (error) {
    console.error("Update subscription error:", error.message);
    res.status(500).json({
      message: "Failed to update subscription",
    });
  }
};

module.exports = {
  getSubscription,
  updateSubscription,
};