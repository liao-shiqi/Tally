"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "首页" },
  { href: "/stats", label: "统计" },
  { href: "/import", label: "导入" },
  { href: "/help", label: "说明" },
  { href: "/settings", label: "设置" },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav className="nav-shell">
      <Link href="/" className="brand-mark">
        礼金本
      </Link>
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`btn ${active ? "btn-primary" : "btn-ghost"}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
