"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect } from "react";

type Props = { value: number; decimals?: number; suffix?: string };

// Число «набегает» от предыдущего значения без повторных рендеров React.
export function AnimatedNumber({ value, decimals = 0, suffix = "" }: Props) {
  const reduceMotion = useReducedMotion();
  const current = useMotionValue(0);
  const text = useTransform(
    current,
    (latest) => `${latest.toFixed(decimals)}${suffix}`,
  );

  useEffect(() => {
    const controls = animate(current, value, {
      duration: reduceMotion ? 0 : 1.1,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [current, value, reduceMotion]);

  return <motion.span>{text}</motion.span>;
}
