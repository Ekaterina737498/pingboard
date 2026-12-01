import type { Variants } from "motion/react";

export const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export const spring = { type: "spring", stiffness: 320, damping: 24 } as const;

// Отклик кнопок на наведение и нажатие.
export const press = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.95 },
};

// Дочерние элементы с variants={riseItem} появляются по очереди.
export const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export const riseItem: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: spring },
};
