import { useDispatch, useSelector } from "react-redux";
import {
  setCurrentPlan,
  setBillingCycle,
} from "../../features/Subscription/SubscriptionSlice";
import {
  selectSubscription,
} from "../../features/Subscription/SubscriptionSelector";
import "./Upgrade.css";

function Upgrade() {
  const dispatch = useDispatch();
  const { currentPlan, billingCycle, plans } =
    useSelector(selectSubscription);

  const handleBillingChange = (cycle) => {
    dispatch(setBillingCycle(cycle));
  };

  const handlePlanChange = (planId) => {
    dispatch(setCurrentPlan(planId));
  };

  return (
    <div className="upgrade-page">
      <div className="upgrade-heading">
        <h1>Choose Your Plan</h1>
        <p>Manage your finances smarter with the right FinTrack plan.</p>
      </div>

      <div className="billing-toggle">
        <button
          className={billingCycle === "monthly" ? "active" : ""}
          onClick={() => handleBillingChange("monthly")}
        >
          Monthly
        </button>

        <button
          className={billingCycle === "yearly" ? "active" : ""}
          onClick={() => handleBillingChange("yearly")}
        >
          Yearly
          <span> Save more</span>
        </button>
      </div>

      <div className="plans-container">
        {plans.map((plan) => {
          const price =
            billingCycle === "monthly"
              ? plan.monthlyPrice
              : plan.yearlyPrice;

          const isCurrent = currentPlan === plan.id;

          return (
            <div
              className={`plan-card ${plan.id} ${
                isCurrent ? "current-plan" : ""
              }`}
              key={plan.id}
            >
              {isCurrent && (
                <span className="current-badge">Current Plan</span>
              )}

              <h2>{plan.name}</h2>

              <p className="plan-description">{plan.description}</p>

              <div className="plan-price">
                <strong>₹{price.toLocaleString("en-IN")}</strong>
                <span>
                  /{billingCycle === "monthly" ? "month" : "year"}
                </span>
              </div>

              <button
                className="plan-button"
                disabled={isCurrent}
                onClick={() => handlePlanChange(plan.id)}
              >
                {isCurrent
                  ? "Current Plan"
                  : plan.monthlyPrice === 0 && currentPlan !== "free"
                  ? "Downgrade to Free"
                  : "Choose Plan"}
              </button>

              <div className="plan-features">
                <h4>What's included</h4>

                {plan.features.map((feature, index) => (
                  <div className="plan-feature" key={index}>
                    <span>✓</span>
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="upgrade-note">
        Plan selection is currently a demonstration. No payment will be charged.
      </p>
    </div>
  );
}

export default Upgrade;