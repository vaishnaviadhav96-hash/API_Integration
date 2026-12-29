"use client";

import { useState } from "react";
import { Compass, Heart, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Explore", href: "#explore" },
  { label: "Categories", href: "#categories" },
  { label: "About", href: "#about" },
];

export default function Navbar({
  favoritesCount = 0,
  showFavoritesOnly = false,
  onToggleFavorites,
  onDiscover,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const handleFavoritesClick = () => {
    setMobileMenuOpen(false);
    if (onToggleFavorites) {
      onToggleFavorites();
    }
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDiscoverClick = () => {
    setMobileMenuOpen(false);
    if (onDiscover) {
      onDiscover();
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#08080D]/80 backdrop-blur-xl">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: Brand Logo */}
        <a
          href="#home"
          onClick={handleLinkClick}
          className="flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-[0.14em] text-white transition-opacity hover:opacity-90"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#9B7AFF] to-[#6E48FF] text-sm font-black text-white shadow-lg shadow-[#9B7AFF]/25">
            W
          </span>
          <span className="leading-none">
            WALLORA<span className="text-[#9B7AFF]">.</span>
          </span>
        </a>

        {/* Center: Desktop Nav Links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-gray-400 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={handleFavoritesClick}
            aria-label="Toggle favorites view"
            aria-pressed={showFavoritesOnly}
            className={`relative inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-all ${
              showFavoritesOnly
                ? "border-[#9B7AFF] bg-[#9B7AFF]/15 text-[#C4B5FD]"
                : "border-white/10 bg-[#15151E] text-gray-200 hover:border-white/25 hover:text-white"
            }`}
          >
            <Heart
              size={16}
              className={showFavoritesOnly ? "fill-[#9B7AFF] text-[#9B7AFF]" : ""}
            />
            <span className="hidden sm:inline">Favorites</span>
            {favoritesCount > 0 && (
              <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#9B7AFF] px-1.5 py-0.5 text-[11px] font-bold leading-none text-[#08080D]">
                {favoritesCount}
              </span>
            )}
          </button>

          <a
            href="#explore"
            onClick={handleDiscoverClick}
            className="hidden h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-[#08080D] transition-all hover:bg-[#9B7AFF] hover:text-[#08080D] sm:inline-flex"
          >
            <Compass size={16} />
            <span>Discover</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#15151E] text-white transition-colors hover:border-white/25 md:hidden"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#0B0B12]/95 px-4 pb-6 pt-4 backdrop-blur-xl md:hidden animate-fade-in">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={handleLinkClick}
                className="rounded-xl px-4 py-3 text-base font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={handleFavoritesClick}
              className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all ${
                showFavoritesOnly
                  ? "border-[#9B7AFF] bg-[#9B7AFF]/15 text-[#C4B5FD]"
                  : "border-white/10 bg-[#15151E] text-white"
              }`}
            >
              <Heart
                size={16}
                className={showFavoritesOnly ? "fill-[#9B7AFF] text-[#9B7AFF]" : ""}
              />
              <span>
                Favorites{favoritesCount > 0 ? ` (${favoritesCount})` : ""}
              </span>
            </button>

            <a
              href="#explore"
              onClick={handleDiscoverClick}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-semibold text-[#08080D] transition-colors hover:bg-[#9B7AFF]"
            >
              <Compass size={16} />
              <span>Discover Wallpapers</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}