import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Menu,
  X,
  LayoutDashboard,
  Package,
  Warehouse,
  Receipt,
  History,
  Users,
  ChartColumn,
  Bell,
  Settings,
} from "lucide-react";
import Brand from "./Brand";
const links = [
  ["dashboard", LayoutDashboard, "Dashboard"],
  ["products", Package, "Products"],
  ["inventory", Warehouse, "Inventory"],
  ["billing", Receipt, "Billing"],
  ["bill-history", History, "Bill history"],
  ["customers", Users, "Customers"],
  ["reports", ChartColumn, "Reports"],
  ["alerts", Bell, "Alerts"],
  ["settings", Settings, "Settings"],
];
export default function Sidebar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className="menu-btn"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      {open && (
        <button
          className="shade"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <nav
        className={open ? "sidebar open" : "sidebar"}
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        <Brand />
        {links.map(([path, Icon, label]) => (
          <NavLink key={path} to={"/" + path} onClick={() => setOpen(false)}>
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
