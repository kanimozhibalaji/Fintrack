import { useSelector } from "react-redux";


import { selectSettings } from "../features/Settings/SettingSelector";
import { formatDate, formatMoney } from "../features/Settings/SettingUtils";

function useAppSettings() {
  const settings = useSelector(selectSettings);

  const currency = settings.currency || "INR";
  const dateFormat = settings.dateFormat || "DD/MM/YYYY";

  const formatAmount = (amount) => {
    return formatMoney(amount, currency);
  };

  const formatDisplayDate = (date) => {
    return formatDate(date, dateFormat);
  };

  return {
    settings,
    currency,
    dateFormat,
    theme: settings.theme,
    formatAmount,
    formatDisplayDate,
    formatCurrency: formatAmount,
    formatDate: formatDisplayDate,
  };
}

export default useAppSettings;