
import { PullCord } from "pullcord";
import "pullcord/pullcord.css";

import { useTheme } from "../../context/ThemeContext";

function ThemeToggle() {
  const { isDark, setTheme } = useTheme();

  const handlePull = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <PullCord
      onPull={handlePull}
      pulled={!isDark}
      ariaLabel="Toggle light and dark theme"
    />
  );
}

export default ThemeToggle;
