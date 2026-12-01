"use client";

import { motion, useReducedMotion } from "motion/react";

export type Tone = "up" | "down" | "wait";

const COLOR: Record<Tone, string> = {
  up: "bg-accent",
  down: "bg-bad",
  wait: "bg-muted",
};

// У недоступного сайта «пульс» чаще.
const PULSE_SECONDS: Record<Tone, number> = { up: 1.8, down: 1, wait: 1.4 };

export function StatusDot({ tone }: { tone: Tone }) {
  const reduceMotion = useReducedMotion();

  return (
    <span aria-hidden="true" className="relative flex size-3 shrink-0">
      {!reduceMotion && (
        <motion.span
          // Новый key перезапускает анимацию с другой скоростью.
          key={tone}
          className={`absolute inset-0 rounded-full ${COLOR[tone]}`}
          initial={{ scale: 1, opacity: 0.7 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{
            duration: PULSE_SECONDS[tone],
            repeat: Infinity,
            ease: "easeOut",
          }}
        />
      )}
      <span className={`relative size-3 rounded-full ${COLOR[tone]}`} />
    </span>
  );
}
