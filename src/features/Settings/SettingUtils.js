export const currencyOptions = [
  { label: "Indian Rupee (INR ₹)", value: "INR", symbol: "₹" },
  { label: "US Dollar (USD $)", value: "USD", symbol: "$" },
  { label: "Euro (EUR €)", value: "EUR", symbol: "€" },
  { label: "British Pound (GBP £)", value: "GBP", symbol: "£" },
];

export const dateFormatOptions = [
  { label: "DD/MM/YYYY", value: "DD/MM/YYYY" },
  { label: "MM/DD/YYYY", value: "MM/DD/YYYY" },
  { label: "YYYY-MM-DD", value: "YYYY-MM-DD" },
];

export const getCurrencySymbol = (currency) => {
  return (
    currencyOptions.find((item) => item.value === currency)?.symbol || "₹"
  );
};

export const formatMoney = (amount, currency = "INR") => {
  const localeByCurrency = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "de-DE",
    GBP: "en-GB",
  };

  return new Intl.NumberFormat(localeByCurrency[currency] || "en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

export const formatDate = (date, format = "DD/MM/YYYY") => {
  if (!date) return "";

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const day = String(parsedDate.getDate()).padStart(2, "0");
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const year = parsedDate.getFullYear();

  if (format === "MM/DD/YYYY") {
    return `${month}/${day}/${year}`;
  }

  if (format === "YYYY-MM-DD") {
    return `${year}-${month}-${day}`;
  }

  return `${day}/${month}/${year}`;
};