import { motion } from "framer-motion";

/** Slow-drifting decorative gradient blobs behind an auth screen. Purely
 * cosmetic — sits behind the card via z-index, ignores pointer events. */
export function AuthBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand-400/30 blur-3xl dark:bg-brand-500/20"
        animate={{ x: [0, 30, 0], y: [0, 24, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/10"
        animate={{ x: [0, -24, 0], y: [0, -28, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
      <motion.div
        className="absolute right-1/4 top-1/3 h-56 w-56 rounded-full bg-violet-300/20 blur-3xl dark:bg-violet-500/10"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />
    </div>
  );
}
