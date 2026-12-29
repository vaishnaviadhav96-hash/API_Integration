"use client";

import { Search, ArrowRight, Sparkles, X } from "lucide-react";

const popularKeywords = [
    "Nature",
    "Mountains",
    "Abstract",
    "Space",
    "Architecture",
    "Minimal",
    "Ocean",
];

export default function Hero({ query, setQuery, onSearch }) {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch(query);
    };

    return (
        <section
            id="home"
            className="relative overflow-hidden bg-[#08080D] px-4 pb-16 pt-20 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8"
        >
            {/* Subtle purple ambient background glows */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[-140px] h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-[#9B7AFF]/[0.14] blur-[130px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute right-[10%] top-[120px] h-[280px] w-[280px] rounded-full bg-[#6E48FF]/[0.10] blur-[110px]"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[8%] top-[180px] h-[240px] w-[240px] rounded-full bg-[#B69DFF]/[0.08] blur-[100px]"
            />

            <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
                {/* Eyebrow pill */}
                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#9B7AFF]/30 bg-[#9B7AFF]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C8B8FF]">
                    <Sparkles size={13} className="text-[#9B7AFF]" />
                    <span>Your world. Your wallpaper.</span>
                </div>

                {/* Main Heading */}
                <h1 className="max-w-3xl text-balance text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-6xl lg:text-7xl">
                    Find your{" "}
                    <span className="bg-gradient-to-r from-[#9B7AFF] via-[#C4B0FF] to-[#7B5CFF] bg-clip-text text-transparent">
                        visual escape.
                    </span>
                </h1>

                {/* Description */}
                <p className="mt-6 max-w-2xl text-pretty text-base leading-relaxed text-gray-400 sm:text-lg">
                    Discover millions of curated, high-resolution wallpapers and open
                    photography. Search by mood, save your favorites, and transform your
                    screen effortlessly.
                </p>

                {/* Search Bar */}
                <form
                    onSubmit={handleSubmit}
                    className="mt-10 flex w-full max-w-2xl items-center gap-2 rounded-2xl border border-white/10 bg-[#15151E]/95 p-2 pl-4 shadow-2xl shadow-black/50 backdrop-blur-md transition-all focus-within:border-[#9B7AFF]/60 focus-within:ring-2 focus-within:ring-[#9B7AFF]/20 sm:pl-5"
                >
                    <Search size={20} className="shrink-0 text-gray-400" />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search nature, space, architecture, minimal..."
                        aria-label="Search wallpapers"
                        className="h-11 w-full min-w-0 bg-transparent text-sm text-white placeholder:text-gray-500 focus:outline-none sm:text-base"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear search"
                            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    )}
                    <button
                        type="submit"
                        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#9B7AFF] px-4 text-sm font-semibold text-[#08080D] transition-all hover:bg-[#B297FF] active:scale-[0.98] sm:px-6"
                    >
                        <span>Search</span>
                        <ArrowRight size={16} className="hidden sm:block" />
                    </button>
                </form>

                {/* Popular Search Keywords */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                    <span className="mr-1 text-xs font-medium uppercase tracking-wider text-gray-500">
                        Popular:
                    </span>
                    {popularKeywords.map((item) => (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onSearch(item)}
                            className="rounded-full border border-white/[0.08] bg-[#15151E]/80 px-3.5 py-1.5 text-xs font-medium text-gray-300 transition-all hover:border-[#9B7AFF]/50 hover:bg-[#9B7AFF]/15 hover:text-white"
                        >
                            {item}
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}