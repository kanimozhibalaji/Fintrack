export const selectSubscription = (state) => state.subscription;

export const selectCurrentPlan = (state) =>
  state.subscription.currentPlan;

export const selectBillingCycle = (state) =>
  state.subscription.billingCycle;

export const selectPlans = (state) =>
  state.subscription.plans;