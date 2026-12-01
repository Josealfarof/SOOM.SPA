"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/", label: "Inicio" },
    { href: "/conoce-tu-piel", label: "Conoce tu Piel" },
    { href: "/guia-rutina", label: "Guía de Rutina" },
    { href: "/ingredientes", label: "Ingredientes" },
  ];

  const navBg =
    isHome && !scrolled
      ? "bg-transparent"
      : "bg-linen/95 backdrop-blur-sm border-b border-parchment/60";

  const textColor =
    isHome && !scrolled ? "text-bark" : "text-bark";

  const logoColor =
    isHome && !scrolled ? "text-bark" : "text-bark";

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}
        style={{ color: "var(--bark)" }}
      >
        <div
          className="max-w-screen-xl mx-auto px-6 md:px-10 flex items-center justify-between"
          style={{ height: scrolled ? "64px" : "80px", transition: "height 0.4s ease" }}
        >
          {/* Logo */}
          <Link href="/" className="flex flex-row items-center gap-3 leading-none group">
            <span
              className="block text-4xl tracking-widest transition-colors duration-300"
              style={{
                fontFamily: "var(--font-display), 'Cormorant Garamond', serif",
                color: "var(--bark)",
                fontStyle: "italic",
              }}
            >
              숨
            </span>
            <span
              className="block text-2xl tracking-[0.22em] font-light transition-colors duration-300"
              style={{
                fontFamily: "var(--font-display), 'Cormorant Garamond', serif",
                color: "var(--bark)",
                letterSpacing: "0.28em",
              }}
            >
              SOOM
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="relative text-xs tracking-[0.18em] uppercase font-medium group transition-colors duration-300"
                style={{
                  color: "var(--warm-gray)",
                }}
              >
                {label}
                <span
                  className="absolute -bottom-0.5 left-0 h-px bg-blush transition-all duration-300"
                  style={{
                    width: pathname === href ? "100%" : "0",
                  }}
                />
                <span
                  className="absolute -bottom-0.5 left-0 h-px bg-blush transition-all duration-300 group-hover:w-full"
                  style={{ width: "0" }}
                />
              </Link>
            ))}
            <Link href="/catalogo" className="btn-primary text-xs py-3 px-7"
              style={{
                background: "var(--sage-dark)",
                borderColor: "var(--sage-dark)",
                color: "white",
              }}
            >
              Tienda
            </Link>

            <Link
              href="/carrito"
              aria-label="Ver carrito"
              className="relative flex items-center justify-center"
              style={{ width: "26px", height: "26px", color: "var(--bark)" }}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1.4" />
                <circle cx="19" cy="21" r="1.4" />
                <path d="M1.5 2h2.4l2.68 12.6a2 2 0 002 1.6h9.48a2 2 0 002-1.56L21.5 7.5H5.6" />
              </svg>
              {count > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-7px",
                    right: "-9px",
                    background: "var(--blush)",
                    color: "var(--bark)",
                    fontSize: "0.6rem",
                    fontWeight: 700,
                    lineHeight: 1,
                    minWidth: "16px",
                    height: "16px",
                    borderRadius: "999px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 3px",
                  }}
                >
                  {count}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile: cart + hamburger */}
          <div className="md:hidden flex items-center gap-1">
            <Link
              href="/carrito"
              aria-label="Ver carrito"
              className="relative flex items-center justify-center p-2"
              style={{ color: "var(--bark)" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1.4" />
                <circle cx="19" cy="21" r="1.4" />
                <path d="M1.5 2h2.4l2.68 12.6a2 2 0 002 1.6h9.48a2 2 0 002-1.56L21.5 7.5H5.6" />
              </svg>
              {count > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "0px",
                    right: "0px",
                    background: "var(--blush)",
                    color: "var(--bark)",
                    fontSize: "0.58rem",
                    fontWeight: 700,
                    lineHeight: 1,
                    minWidth: "15px",
                    height: "15px",
                    borderRadius: "999px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 3px",
                  }}
                >
                  {count}
                </span>
              )}
            </Link>

            <button
              className="flex flex-col gap-1.5 p-2 -mr-2"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menú"
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="block h-px w-6 transition-all duration-300"
                  style={{
                    background: "var(--bark)",
                    transform:
                      menuOpen
                        ? i === 0
                          ? "rotate(45deg) translate(5px, 5px)"
                          : i === 1
                          ? "scaleX(0)"
                          : "rotate(-45deg) translate(5px, -5px)"
                        : "none",
                  }}
                />
              ))}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className="fixed inset-0 z-40 md:hidden flex flex-col transition-all duration-500"
        style={{
          background: "var(--cream)",
          transform: menuOpen ? "translateX(0)" : "translateX(100%)",
        }}
      >
        <div className="flex-1 flex flex-col items-center justify-center gap-8 pt-20 pb-12">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-4xl font-light tracking-widest"
              style={{
                fontFamily: "var(--font-display), serif",
                color: "var(--bark)",
              }}
            >
              {label}
            </Link>
          ))}
          <div className="mt-4">
            <Link href="/catalogo" className="btn-primary">
              Ver Tienda
            </Link>
          </div>
        </div>
        <p
          className="text-center text-xs pb-8 tracking-widest uppercase"
          style={{ color: "var(--warm-gray)" }}
        >
          숨 · Respira · Conecta
        </p>
      </div>
    </>
  );
}
