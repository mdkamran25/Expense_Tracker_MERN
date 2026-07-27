import { useEffect, useRef } from "react";
import { animate, useMotionValue, useTransform, motion } from "framer-motion";

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  decimals?: number;
}

export function AnimatedNumber({ value, prefix = "", decimals = 0 }: AnimatedNumberProps) {
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) =>
    `${prefix}${v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`
  );
  const isFirstRender = useRef(true);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: isFirstRender.current ? 0.9 : 0.5,
      ease: "easeOut",
    });
    isFirstRender.current = false;
    return controls.stop;
  }, [value, motionValue]);

  return <motion.span>{rounded}</motion.span>;
}
