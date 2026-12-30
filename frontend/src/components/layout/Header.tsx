"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, ArrowUpRight, MoveUpRight } from "lucide-react";
import { publicNavigation } from "@/config/navigation";
export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <header
      className="header"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
          document.querySelector<HTMLButtonElement>(".menu-toggle")?.focus();
        }
      }}
    >
      <Link className="brand" href="/">
        <span className="brand-mark">
          <MoveUpRight size={24} />
        </span>
        <span>
          COMEX<small>ACADEMY</small>
        </span>
      </Link>
      <nav id="public-navigation" className={open ? "nav nav-open" : "nav"} aria-label="Principal">
        {publicNavigation.map((item) => (
          <Link
            onClick={() => setOpen(false)}
            aria-current={pathname === item.href ? "page" : undefined}
            key={item.href}
            href={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link href="/login" className="header-access">
        Autogestión <ArrowUpRight size={15} />
      </Link>
      <button
        className="menu-toggle"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        aria-expanded={open}
        aria-controls="public-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
