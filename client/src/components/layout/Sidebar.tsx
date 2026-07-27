import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Wallet2, LogOut } from "lucide-react";
import { NAV_ITEMS } from "./navItems";
import { useAuth } from "../../context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-neutral-200/80 bg-surface-raised px-4 py-6 md:flex dark:border-neutral-800 dark:bg-surface-raised-dark">
      <div className="flex items-center gap-2.5 px-2">
        <div className="rounded-xl bg-brand-600 p-2 text-white">
          <Wallet2 size={20} />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-semibold tracking-tight leading-tight">ExpenseTracker</p>
          <p className="truncate text-xs text-neutral-400">Manage your finances</p>
        </div>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            {({ isActive }) => (
              <div className="relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors">
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-xl bg-brand-600"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <item.icon
                  size={18}
                  className={`relative z-10 ${isActive ? "text-white" : "text-neutral-400"}`}
                />
                <span className={`relative z-10 ${isActive ? "text-white" : "text-neutral-600 dark:text-neutral-300"}`}>
                  {item.label}
                </span>
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
          {user?.name?.[0]?.toUpperCase() ?? "?"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">{user?.name}</p>
          <p className="truncate text-xs text-neutral-400">{user?.email}</p>
        </div>
        <ThemeToggle />
        <button
          onClick={logout}
          className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-red-500 dark:hover:bg-neutral-800"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
