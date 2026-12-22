"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getMessages } from "@/i18n";
import { Logo } from "./Logo";

export function SiteHeader() {
  const t = getMessages().nav;
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const links = [
    { href: "/explore", label: t.explore },
    { href: "/#locations", label: t.locations },
    { href: "/#eras", label: t.eras },
    { href: "/#about", label: t.about },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-navy-line bg-navy text-cream">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-cream focus:px-4 focus:py-2 focus:text-navy">
        {t.skip}
      </a>
      <div className="shell flex h-[calc(4rem-1px)] items-center justify-between">
        <Link href="/" aria-label={t.home} onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav aria-label={t.label} className="hidden gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="py-2 hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="-mr-3 grid size-12 place-items-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.close : t.open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 8h18M3 16h18" />}
          </svg>
        </button>
      </div>
      <nav id="mobile-menu" aria-label={t.label} hidden={!open} className="absolute inset-x-0 top-full border-b border-navy-line bg-navy md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-t border-navy-line px-5 py-4">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
