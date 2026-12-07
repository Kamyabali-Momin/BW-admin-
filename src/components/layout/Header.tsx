import React from "react";
import { ArrowLeftIcon, ChevronRightIcon, MenuIcon } from "lucide-react";

interface HeaderProps {
  trail: string[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobile: () => void;
}

export function Header({ trail, collapsed, onToggleCollapse, onOpenMobile }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-[70px] items-center gap-3 border-b border-line bg-white px-4 lg:px-6">
      <button
        type="button"
        onClick={onOpenMobile}
        aria-label="Open menu"
        className="flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-field lg:hidden">
        
        <MenuIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="-ml-10 hidden h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink-muted shadow-card hover:text-ink lg:flex">
        
        <ArrowLeftIcon
          className={`h-4 w-4 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`} />
        
      </button>

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1.5">
          <li className="shrink-0 text-[15px] font-semibold text-ink">Dashboard</li>
          {trail.map((item, i) =>
          <li key={item} className="flex min-w-0 items-center gap-1.5">
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
              <span
              className={`truncate text-[13px] font-medium ${
              i === trail.length - 1 ? "text-ink-muted" : "text-ink-muted"} ${
              i < trail.length - 1 ? "hidden sm:inline" : ""}`}
              aria-current={i === trail.length - 1 ? "page" : undefined}>
              
                {item}
              </span>
            </li>
          )}
        </ol>
      </nav>

      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-soft text-base font-medium text-sky-ink"
        aria-label="Signed in as M">
        
        M
      </div>
    </header>);

}