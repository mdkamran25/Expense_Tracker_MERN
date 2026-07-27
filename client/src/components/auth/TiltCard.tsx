import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { type MouseEvent, type ReactNode } from "react";

const SPRING = { stiffness: 300, damping: 22, mass: 0.6 };

/** Tilts its children in 3D toward the cursor, springs back to neutral on
 * mouse leave. Wrap a single card-like child; needs no layout of its own. */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), SPRING);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-10, 10]), SPRING);
  const scale = useSpring(1, SPRING);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleMouseEnter() {
    scale.set(1.02);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
    scale.set(1);
  }

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, scale, transformPerspective: 900 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
