"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Steps through 0..length (inclusive) while `active`, pausing on the
 * final state before looping. With reduced motion it rests on the final state.
 */
export function useCycle(length: number, active: boolean, interval = 1100, hold = 2600) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!active || reduce) return;
    let timer: number;
    const tick = (current: number) => {
      const next = current >= length ? 0 : current + 1;
      timer = window.setTimeout(
        () => {
          setStep(next);
          tick(next);
        },
        current >= length ? hold : interval,
      );
    };
    tick(0);
    return () => window.clearTimeout(timer);
  }, [active, reduce, length, interval, hold]);

  return reduce ? length : step;
}
