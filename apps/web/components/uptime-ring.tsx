"use client";

import { motion, useReducedMotion } from "motion/react";
import { AnimatedNumber } from "./animated-number";

export function UptimeRing({ value }: { value: number | null }) {
  const reduceMotion = useReducedMotion();
  const color = value !== null && value < 90 ? "stroke-bad" : "stroke-accent";

  return (
    <div className="relative size-44 shrink-0">
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="size-full -rotate-90"
      >
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          strokeWidth="10"
          className="stroke-line"
        />
        {value !== null && value > 0 && (
          <motion.circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            className={color}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: value / 100 }}
            transition={{ duration: reduceMotion ? 0 : 1.4, ease: "easeInOut" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="font-mono text-2xl font-semibold">
          {value === null ? (
            "Нет данных"
          ) : (
            <AnimatedNumber value={value} decimals={1} suffix="%" />
          )}
        </p>
        <p className="text-xs text-muted">аптайм за 24 ч</p>
      </div>
    </div>
  );
}
