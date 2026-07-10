"use client";

import { useEffect } from "react";
import { animate, useMotionValue, useTransform, motion } from "framer-motion";
import { formatNumber } from "@/lib/utils";

/**
 * Silliq "Counter" animatsiyasi.
 * Qiymat o'zgarganda (masalan, limit kamayganda) raqam eski qiymatdan
 * yangisiga ravon o'tadi — "Count down" effekti.
 */
export function AnimatedNumber({
  value,
  className,
  duration = 1.1,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  const motionValue = useMotionValue(value);
  // Raqamni o'zbekcha formatda matnga aylantiramiz: 215000 -> "215 000"
  const rounded = useTransform(motionValue, (latest) => formatNumber(latest));

  useEffect(() => {
    // ease-out egri chizig'i — boshida tez, oxirida sekin (premium his)
    const controls = animate(motionValue, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
    });
    return controls.stop;
  }, [value, duration, motionValue]);

  return <motion.span className={className}>{rounded}</motion.span>;
}
