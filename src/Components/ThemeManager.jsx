import { useEffect } from "react";
import { useSelector } from "react-redux";

function ThemeManager() {
  const theme = useSelector((state) => state.settings.theme);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme || "light"
    );
  }, [theme]);

  return null;
}

export default ThemeManager;