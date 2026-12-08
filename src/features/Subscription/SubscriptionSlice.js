import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  currentPlan: "free",
  billingCycle: "monthly",
  plans: [
    {
      id: "free",
      name: "Free",
      monthlyPrice: 0,
      yearlyPrice: 0,
      description: "For personal expense tracking",
      features: [
        "Unlimited transactions",
        "Basic dashboard",
        "Category management",
        "Monthly budget tracking",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      monthlyPrice: 199,
      yearlyPrice: 1999,
      description: "For smarter financial management",
      features: [
        "Everything in Free",
        "Advanced analytics",
        "Recurring transactions",
        "Budget insights",
        "Detailed reports",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      monthlyPrice: 399,
      yearlyPrice: 3999,
      description: "For complete financial control",
      features: [
        "Everything in Pro",
        "Advanced financial reports",
        "Custom financial goals",
        "Priority support",
        "Premium insights",
      ],
    },
  ],
};

const subscriptionSlice = createSlice({
  name: "subscription",
  initialState,
  reducers: {
    setCurrentPlan: (state, action) => {
      state.currentPlan = action.payload;
    },
    setBillingCycle: (state, action) => {
      state.billingCycle = action.payload;
    },
  },
});

export const {
  setCurrentPlan,
  setBillingCycle,
} = subscriptionSlice.actions;

export default subscriptionSlice.reducer;