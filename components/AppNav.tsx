"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "礼金本" },
  { href: "/search", label: "全局搜索" },
  { href: "/stats", label: "全部统计" },
  { href: "/settings", label: "设置" },
];

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav className="mb-5 flex flex-wrap items-center gap-2">
      <Link href="/" className="mr-2 text-lg font-semibold tracking-tight">
        Tally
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
