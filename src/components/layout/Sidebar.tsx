import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDownIcon, XIcon } from "lucide-react";
import { navItems, type NavItem } from "../../data/navigation";
import { getAuthSession, hasPermission } from "../../utils/auth";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-sidebar transition-[width] duration-200 ease-out lg:flex ${
        collapsed ? "w-[76px]" : "w-[265px]"}`
        }>
        
        <SidebarContent collapsed={collapsed} />
      </aside>

      <AnimatePresence>
        {mobileOpen &&
        <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCloseMobile} />
          
            <motion.aside
            className="absolute inset-y-0 left-0 flex w-[265px] flex-col bg-sidebar"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}>
            
              <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close menu"
              className="absolute right-3 top-5 flex h-8 w-8 items-center justify-center rounded-full text-sidebar-text hover:bg-sidebar-hover">
              
                <XIcon className="h-4 w-4" />
              </button>
              <SidebarContent collapsed={false} />
            </motion.aside>
          </div>
        }
      </AnimatePresence>
    </>);

}

function SidebarContent({ collapsed }: {collapsed: boolean;}) {
  const session = getAuthSession();
  const visibleItems = navItems.filter(
    (item) => !item.permission || hasPermission(item.permission, session)
  );

  return (
    <>
      <div className="flex h-[70px] shrink-0 items-center border-b border-dashed border-sidebar-border px-5">
        <span className="whitespace-nowrap text-xl font-bold text-white">
          {collapsed ? "EC" : "Experts Club"}
        </span>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-6">
        <ul className="space-y-1.5">
          {visibleItems.map((item) =>
          <li key={item.label}>
              {item.children ?
            <NavGroup item={item} collapsed={collapsed} /> :

            <NavEntry item={item} collapsed={collapsed} />
            }
            </li>
          )}
        </ul>
      </nav>
    </>);

}

const baseItem =
"flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-left text-[15px] font-medium text-sidebar-text transition-colors duration-150 hover:bg-sidebar-hover hover:text-white";

function NavEntry({ item, collapsed }: {item: NavItem;collapsed: boolean;}) {
  const Icon = item.icon;
  const inner =
  <>
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      {!collapsed && <span className="flex-1 leading-snug">{item.label}</span>}
      {!collapsed && item.badge &&
    <span className="rounded bg-alert px-3 py-1 text-xs font-medium text-white">
          {item.badge}
        </span>
    }
    </>;


  if (item.to) {
    return (
      <NavLink
        to={item.to}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
        `${baseItem} ${isActive ? "bg-sidebar-active font-semibold text-white" : ""}`
        }>
        
        {inner}
      </NavLink>);

  }
  return (
    <button type="button" title={collapsed ? item.label : undefined} className={baseItem}>
      {inner}
    </button>);

}

function NavGroup({ item, collapsed }: {item: NavItem;collapsed: boolean;}) {
  const location = useLocation();
  const children = item.children ?? [];
  const isWithin = children.some((c) => location.pathname === c.to);
  const [open, setOpen] = useState(true);
  const Icon = item.icon;

  if (collapsed) {
    return (
      <NavLink
        to={children[0]?.to ?? "#"}
        title={item.label}
        className={`${baseItem} ${isWithin ? "bg-sidebar-active text-white" : ""}`}>
        
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      </NavLink>);

  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`${baseItem} ${isWithin ? "text-white" : ""}`}>
        
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span className="flex-1 leading-snug">{item.label}</span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden="true" />
        
      </button>
      {open &&
      <ul className="mt-1 space-y-1 pl-[30px]">
          {children.map((child) =>
        <li key={child.to}>
              <NavLink
            to={child.to}
            className={({ isActive }) =>
            `block rounded-lg border-l border-sidebar-border px-4 py-2 text-sm font-medium transition-colors duration-150 hover:bg-sidebar-hover hover:text-white ${
            isActive ? "bg-sidebar-active font-semibold text-white" : "text-sidebar-text"}`

            }>
            
                {child.label}
              </NavLink>
            </li>
        )}
        </ul>
      }
    </div>);

}