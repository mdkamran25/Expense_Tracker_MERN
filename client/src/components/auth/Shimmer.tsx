import { motion } from "framer-motion";

interface ShimmerProps {
  delay?: number;
  /** Seconds of stillness between sweeps. */
  interval?: number;
}

/** A light sweep across whatever `relative overflow-hidden` container it's
 * placed inside. Purely decorative — ignores pointer events. */
export function Shimmer({ delay = 0, interval = 3 }: ShimmerProps) {
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "linear-gradient(75deg, transparent 42%, rgba(255,255,255,0.55) 50%, transparent 58%)",
      }}
      initial={{ x: "-150%" }}
      animate={{ x: "150%" }}
      transition={{ duration: 1.4, repeat: Infinity, repeatDelay: interval, ease: "easeInOut", delay }}
    />
  );
}
