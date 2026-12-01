"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribeToTheme } from "@/lib/theme";
import { press } from "./motion-presets";

const SUN =
  "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19";
const MOON = "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z";

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getTheme,
    () => "dark" as const,
  );
  const next = theme === "dark" ? "light" : "dark";

  return (
    <motion.button
      {...press}
      type="button"
      onClick={() => setTheme(next)}
      aria-label={
        next === "light" ? "Включить светлую тему" : "Включить тёмную тему"
      }
      className="btn btn-ghost relative w-12 px-0"
    >
      <AnimatePresence initial={false}>
        <motion.svg
          key={theme}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="absolute"
          initial={{ opacity: 0, rotate: -120, scale: 0.2 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 120, scale: 0.2 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <path d={theme === "dark" ? MOON : SUN} />
        </motion.svg>
      </AnimatePresence>
    </motion.button>
  );
}
