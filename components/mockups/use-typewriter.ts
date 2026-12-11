"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/** Reveals `text` character by character once `active` turns true. */
export function useTypewriter(text: string, active: boolean, speed = 22) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!active || reduce) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= text.length) window.clearInterval(id);
    }, speed);
    return () => window.clearInterval(id);
  }, [active, reduce, text, speed]);

  const done = reduce || count >= text.length;
  return { shown: reduce ? text : text.slice(0, count), done };
}
