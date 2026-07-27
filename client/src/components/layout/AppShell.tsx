import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Wallet2 } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";

export function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen">
      <Sidebar />
      <div className="md:pl-64">
        <div className="flex items-center gap-2 border-b border-neutral-200/80 bg-surface-raised px-4 py-4 md:hidden dark:border-neutral-800 dark:bg-surface-raised-dark">
          <div className="rounded-lg bg-brand-600 p-1.5 text-white">
            <Wallet2 size={16} />
          </div>
          <span className="font-semibold">ExpenseTracker</span>
        </div>
        <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:px-8 md:pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
