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

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="nav-shell nav-shell-top" aria-label="主导航">
        <Link href="/" className="brand-mark">
          礼金本
        </Link>
        <div className="nav-links-desktop">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`btn ${isActive(pathname, link.href) ? "btn-primary" : "btn-ghost"}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </nav>

      <nav className="nav-bottom" aria-label="底部导航">
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-tab ${active ? "nav-tab-active" : ""}`}
            >
              <span className="nav-tab-label">{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
