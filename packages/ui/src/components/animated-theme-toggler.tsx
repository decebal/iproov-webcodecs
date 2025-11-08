"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "../utils";

interface AnimatedThemeTogglerProps {
  className?: string;
}

export function AnimatedThemeToggler({ className }: AnimatedThemeTogglerProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-12 w-24 items-center rounded-full border-2 border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-800 transition-colors",
        className
      )}
      aria-label="Toggle theme"
    >
      <span
        className={cn(
          "absolute h-8 w-8 transform rounded-full bg-white shadow-md transition-transform duration-300 ease-in-out dark:bg-gray-700",
          isDark ? "translate-x-14" : "translate-x-2"
        )}
      />
      <Sun
        className={cn(
          "absolute left-3 h-5 w-5 transition-opacity duration-300",
          isDark ? "opacity-0" : "opacity-100 text-yellow-500"
        )}
      />
      <Moon
        className={cn(
          "absolute right-3 h-5 w-5 transition-opacity duration-300",
          isDark ? "opacity-100 text-blue-400" : "opacity-0"
        )}
      />
    </button>
  );
}
