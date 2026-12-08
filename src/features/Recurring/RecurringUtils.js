export const getRecurringDurationLabel = (item) => {
  if (item.durationType === "installments") {
    return `${item.totalPayments || 0} payments`;
  }

  if (item.durationType === "date") {
    return `Until ${item.endDate || ""}`;
  }

  return "Ongoing";
};

export const getRecurringMonthlyAmount = (item) => {
  const amount = Number(item.amount || 0);

  switch (item.frequency) {
    case "Weekly":
      return amount * 4.33;

    case "Daily":
      return amount * 30;

    case "Quarterly":
      return amount / 3;

    case "Yearly":
        return amount / 12;

    default:
      return amount;
  }
};