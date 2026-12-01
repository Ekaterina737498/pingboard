import { useAnimate, useReducedMotion } from "motion/react";

// Встряхивает элемент, когда отправить форму не получилось.
export function useShake<T extends Element = HTMLDivElement>() {
  const [scope, animate] = useAnimate<T>();
  const reduceMotion = useReducedMotion();

  const shake = () => {
    if (reduceMotion || !scope.current) return;
    animate(scope.current, { x: [0, -12, 10, -6, 4, 0] }, { duration: 0.45 });
  };

  return [scope, shake] as const;
}
