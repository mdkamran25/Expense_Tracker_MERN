import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { NAV_ITEMS } from "./navItems";

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-neutral-200/80 bg-surface-raised/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden dark:border-neutral-800 dark:bg-surface-raised-dark/95">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className="flex-1">
          {({ isActive }) => (
            <div className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium">
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-active"
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-brand-600"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <item.icon
                size={19}
                className={isActive ? "text-brand-600 dark:text-brand-400" : "text-neutral-400"}
              />
              <span className={isActive ? "text-brand-600 dark:text-brand-400" : "text-neutral-400"}>
                {item.label}
              </span>
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
