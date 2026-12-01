"use client";

import { motion, useReducedMotion } from "motion/react";

const SWEEP_SECONDS = 4;

// Задержка совпадает с моментом, когда луч проходит над точкой.
const BLIPS = [
  { cx: 288, cy: 130, r: 7, delay: 0.55, color: "var(--accent)" },
  { cx: 250, cy: 300, r: 6, delay: 1.75, color: "var(--accent)" },
  { cx: 95, cy: 255, r: 7, delay: 2.7, color: "var(--bad)" },
  { cx: 130, cy: 105, r: 5, delay: 3.5, color: "var(--accent)" },
];

export function Radar() {
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      className="w-full max-w-[400px] text-accent"
    >
      <g fill="none" stroke="currentColor" strokeOpacity="0.28">
        {[60, 120, 190].map((radius, index) => (
          <motion.circle
            key={radius}
            cx="200"
            cy="200"
            r={radius}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 1.2,
              delay: reduceMotion ? 0 : index * 0.2,
            }}
          />
        ))}
        <path d="M200 10v380M10 200h380" />
      </g>

      <motion.g
        animate={{ rotate: 360 }}
        transition={{
          duration: SWEEP_SECONDS,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {/* Невидимый круг держит центр вращения в середине радара. */}
        <circle cx="200" cy="200" r="190" fill="none" />
        <path
          d="M200 200L200 10A190 190 0 0 1 334 66Z"
          fill="currentColor"
          fillOpacity="0.08"
        />
        <path
          d="M200 200L295 35A190 190 0 0 1 334 66Z"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <path d="M200 200L334 66" stroke="currentColor" strokeWidth="2.5" />
      </motion.g>

      {BLIPS.map(({ cx, cy, r, delay, color }) => (
        <motion.circle
          key={delay}
          cx={cx}
          cy={cy}
          r={r}
          fill={color}
          initial={{ opacity: 0 }}
          animate={{ opacity: reduceMotion ? 0.8 : [0, 1, 0.15, 0] }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  duration: SWEEP_SECONDS,
                  times: [0, 0.04, 0.7, 1],
                  delay,
                  repeat: Infinity,
                }
          }
        />
      ))}
      <circle cx="200" cy="200" r="6" fill="currentColor" />
    </svg>
  );
}
