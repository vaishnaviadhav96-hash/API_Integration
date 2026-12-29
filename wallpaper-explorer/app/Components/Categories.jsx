"use client";

const categories = [
    "All",
    "Nature",
    "Architecture",
    "Space",
    "Automotive",
    "Minimal",
    "Abstract",
    "City",
    "Ocean",
    "Art",
];

export default function Categories({
    activeCategory = "All",
    onSelect,
    showFavoritesOnly = false,
}) {
    return (
        <section
            id="categories"
            className="mx-auto w-full max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8"
        >
            <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B7AFF]">
                        Explore by style
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        Browse categories
                    </h2>
                </div>
                <p className="text-sm text-gray-400">
                    Pick a theme to refresh the gallery
                </p>
            </div>

            {/* Horizontal scrolling pills on mobile, wrapping cleanly on larger screens */}
            <div className="no-scrollbar -mx-4 flex items-center gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                {categories.map((category) => {
                    const isActive = !showFavoritesOnly && activeCategory === category;
                    return (
                        <button
                            key={category}
                            type="button"
                            onClick={() => onSelect(category)}
                            aria-pressed={isActive}
                            className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                                ? "border-[#9B7AFF] bg-[#9B7AFF] text-[#08080D] shadow-lg shadow-[#9B7AFF]/25"
                                : "border-white/10 bg-[#15151E] text-gray-300 hover:border-[#9B7AFF]/45 hover:bg-[#1C1C28] hover:text-white"
                                }`}
                        >
                            {category}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}