"use client";

import { useEffect, useState, useCallback } from "react";
import {
    Heart,
    Download,
    ExternalLink,
    X,
    Loader2,
    RefreshCw,
    ImageOff,
    Maximize2,
    User,
} from "lucide-react";

const CATEGORY_QUERIES = {
    All: "aesthetic wallpaper landscape",
    Nature: "nature landscape wallpaper",
    Architecture: "modern architecture building",
    Space: "nebula galaxy deep space",
    Automotive: "sports car highway photography",
    Minimal: "minimalist aesthetic photography",
    Abstract: "abstract colorful art texture",
    City: "city night neon skyline",
    Ocean: "ocean waves aerial photography",
    Art: "digital illustration fine art",
};

const SKELETON_HEIGHTS = [
    "h-60",
    "h-80",
    "h-52",
    "h-72",
    "h-64",
    "h-80",
    "h-56",
    "h-72",
];

export default function ImageGallery({
    activeCategory,
    setActiveCategory,
    searchTerm,
    favorites = [],
    onToggleFavorite,
    showFavoritesOnly = false,
    setShowFavoritesOnly,
    onClearSearch,
}) {
    const [images, setImages] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [downloadingId, setDownloadingId] = useState(null);

    const normalizedSearch = searchTerm?.trim().toLowerCase() || "";
    const matchingCategoryKey = normalizedSearch
        ? Object.keys(CATEGORY_QUERIES).find(
              (key) => key.toLowerCase() === normalizedSearch
          )
        : null;

    const effectiveQuery = matchingCategoryKey
        ? CATEGORY_QUERIES[matchingCategoryKey]
        : searchTerm?.trim() ||
          CATEGORY_QUERIES[activeCategory] ||
          `${activeCategory} wallpaper`;

    const fetchWallpapers = useCallback(
        async (pageNum = 1, append = false) => {
            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
                setError(null);
            }

            try {
                const res = await fetch(
                    `/api/images?q=${encodeURIComponent(effectiveQuery)}&page=${pageNum}&page_size=20`
                );
                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.error || "Unable to load wallpapers.");
                }

                const incoming = data.results || [];
                setImages((prev) => {
                    if (!append) return incoming;
                    const existingIds = new Set(prev.map((item) => item.id));
                    const uniqueNew = incoming.filter((item) => !existingIds.has(item.id));
                    return [...prev, ...uniqueNew];
                });
                setPage(pageNum);
                setHasMore(
                    incoming.length > 0 && pageNum < (data.page_count || pageNum)
                );
            } catch (err) {
                setError(err instanceof Error ? err.message : "Something went wrong.");
                if (!append) setImages([]);
            } finally {
                setLoading(false);
                setLoadingMore(false);
            }
        },
        [effectiveQuery]
    );

    useEffect(() => {
        if (!showFavoritesOnly) {
            fetchWallpapers(1, false);
        }
    }, [fetchWallpapers, showFavoritesOnly]);

    // Close preview modal with Escape key
    useEffect(() => {
        if (!selectedImage) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setSelectedImage(null);
        };
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = "";
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [selectedImage]);

    const isFavorite = (id) => favorites.some((fav) => fav.id === id);

    const handleDownload = async (image, e) => {
        if (e) e.stopPropagation();
        setDownloadingId(image.id);

        const safeTitle = (image.title || "wallora-wallpaper")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
            .slice(0, 50);

        try {
            const response = await fetch(image.url);
            if (!response.ok) throw new Error("Direct download blocked");
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = blobUrl;
            link.download = `${safeTitle || "wallora-wallpaper"}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
        } catch {
            // Fallback when remote host blocks CORS fetch
            window.open(image.url, "_blank", "noopener,noreferrer");
        } finally {
            setDownloadingId(null);
        }
    };

    const displayImages = showFavoritesOnly ? favorites : images;

    const headingTitle = showFavoritesOnly
        ? "Your saved favorites"
        : searchTerm
            ? `Results for "${searchTerm}"`
            : activeCategory === "All"
                ? "Explore wallpapers"
                : `${activeCategory} wallpapers`;

    return (
        <section
            id="explore"
            className="mx-auto w-full max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8"
        >
            {/* Section Heading */}
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9B7AFF]">
                        {showFavoritesOnly ? "Saved locally" : "Powered by Openverse"}
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {headingTitle}
                    </h2>
                </div>

                <div className="flex items-center gap-3">
                    {showFavoritesOnly && (
                        <button
                            type="button"
                            onClick={() => setShowFavoritesOnly?.(false)}
                            className="rounded-full border border-white/10 bg-[#15151E] px-4 py-2 text-xs font-medium text-gray-200 transition-colors hover:border-[#9B7AFF]/50 hover:text-white"
                        >
                            Back to Explore
                        </button>
                    )}
                    {!showFavoritesOnly && searchTerm && (
                        <button
                            type="button"
                            onClick={() => onClearSearch?.()}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#15151E] px-4 py-2 text-xs font-medium text-gray-200 transition-colors hover:border-[#9B7AFF]/50 hover:text-white"
                        >
                            <X size={13} />
                            Clear search
                        </button>
                    )}
                    {!loading && displayImages.length > 0 && (
                        <span className="text-xs font-medium text-gray-400">
                            {displayImages.length} images
                        </span>
                    )}
                </div>
            </div>

            {/* Loading Skeleton Masonry */}
            {loading && !showFavoritesOnly && (
                <div className="columns-2 gap-4 md:columns-3 lg:columns-4 sm:gap-5">
                    {SKELETON_HEIGHTS.map((heightClass, index) => (
                        <div
                            key={index}
                            className={`mb-4 w-full break-inside-avoid animate-pulse rounded-2xl border border-white/[0.06] bg-[#15151E] sm:mb-5 ${heightClass}`}
                        />
                    ))}
                </div>
            )}

            {/* Error State */}
            {!loading && error && !showFavoritesOnly && (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-red-500/20 bg-[#15151E] px-6 py-16 text-center">
                    <ImageOff size={36} className="mb-4 text-red-400" />
                    <h3 className="text-lg font-semibold text-white">
                        Could not load wallpapers
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-gray-400">{error}</p>
                    <button
                        type="button"
                        onClick={() => fetchWallpapers(1, false)}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#9B7AFF] px-5 py-2.5 text-sm font-semibold text-[#08080D] transition-colors hover:bg-[#B297FF]"
                    >
                        <RefreshCw size={15} />
                        Try again
                    </button>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && displayImages.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#15151E]/60 px-6 py-20 text-center">
                    {showFavoritesOnly ? (
                        <Heart size={36} className="mb-4 text-[#9B7AFF]" />
                    ) : (
                        <ImageOff size={36} className="mb-4 text-gray-500" />
                    )}
                    <h3 className="text-lg font-semibold text-white">
                        {showFavoritesOnly
                            ? "No favorites saved yet"
                            : "No wallpapers found"}
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-gray-400">
                        {showFavoritesOnly
                            ? "Tap the heart icon on any wallpaper to keep it saved right here in your browser."
                            : "Try a different keyword or pick another category above."}
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            if (showFavoritesOnly) {
                                setShowFavoritesOnly?.(false);
                            } else {
                                onClearSearch?.();
                                setActiveCategory?.("All");
                            }
                        }}
                        className="mt-6 rounded-full bg-[#9B7AFF] px-5 py-2.5 text-sm font-semibold text-[#08080D] transition-colors hover:bg-[#B297FF]"
                    >
                        {showFavoritesOnly ? "Explore wallpapers" : "Reset filters"}
                    </button>
                </div>
            )}

            {/* Responsive Masonry Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop */}
            {!loading && !error && displayImages.length > 0 && (
                <>
                    <div className="columns-2 gap-4 md:columns-3 lg:columns-4 sm:gap-5">
                        {displayImages.map((image) => {
                            const fav = isFavorite(image.id);
                            return (
                                <article
                                    key={image.id}
                                    onClick={() => setSelectedImage(image)}
                                    className="group relative mb-4 cursor-pointer break-inside-avoid overflow-hidden rounded-2xl border border-white/[0.06] bg-[#15151E] shadow-lg shadow-black/30 transition-all duration-300 hover:-translate-y-1 hover:border-[#9B7AFF]/40 hover:shadow-[#9B7AFF]/10 sm:mb-5 animate-fade-in"
                                >
                                    <div className="relative overflow-hidden bg-[#15151E]">
                                        <img
                                            src={image.thumbnail || image.url}
                                            alt={image.title}
                                            loading="lazy"
                                            className="block h-auto min-h-[160px] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                        />

                                        {/* Subtle dark overlay for readability */}
                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080D]/90 via-[#08080D]/15 to-[#08080D]/25 opacity-90 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100" />

                                        {/* Top-right Quick Actions (Favorite always reachable) */}
                                        <div className="absolute right-2.5 top-2.5 flex items-center gap-2 sm:right-3 sm:top-3">
                                            <button
                                                type="button"
                                                onClick={(e) => handleDownload(image, e)}
                                                aria-label={`Download ${image.title}`}
                                                className="hidden h-9 w-9 place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition-all hover:border-[#9B7AFF] hover:bg-[#9B7AFF] hover:text-[#08080D] sm:grid sm:opacity-0 sm:group-hover:opacity-100"
                                            >
                                                {downloadingId === image.id ? (
                                                    <Loader2 size={15} className="animate-spin" />
                                                ) : (
                                                    <Download size={15} />
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onToggleFavorite?.(image);
                                                }}
                                                aria-label={
                                                    fav ? "Remove from favorites" : "Add to favorites"
                                                }
                                                aria-pressed={fav}
                                                className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition-all active:scale-90 ${fav
                                                    ? "border-[#9B7AFF] bg-[#9B7AFF] text-[#08080D] shadow-md shadow-[#9B7AFF]/40"
                                                    : "border-white/15 bg-black/55 text-white hover:border-[#9B7AFF] hover:bg-black/75"
                                                    }`}
                                            >
                                                <Heart size={15} className={fav ? "fill-current" : ""} />
                                            </button>
                                        </div>

                                        {/* Preview indicator (desktop hover) */}
                                        <div className="pointer-events-none absolute left-3 top-3 hidden h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/50 text-white/90 opacity-0 backdrop-blur-md transition-opacity duration-300 sm:grid sm:group-hover:opacity-100">
                                            <Maximize2 size={13} />
                                        </div>
                                    </div>

                                    {/* Card Footer Info (Title + Creator) */}
                                    <div className="flex items-center justify-between gap-2 px-3.5 py-3">
                                        <div className="min-w-0">
                                            <h3 className="truncate text-sm font-semibold text-white">
                                                {image.title}
                                            </h3>
                                            <p className="mt-0.5 truncate text-xs text-gray-400">
                                                {image.creator || "Unknown Creator"}
                                            </p>
                                        </div>
                                        {image.source && (
                                            <span className="hidden shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gray-400 sm:inline-block">
                                                {image.source}
                                            </span>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {/* Load More Pagination */}
                    {!showFavoritesOnly && hasMore && (
                        <div className="mt-12 flex justify-center">
                            <button
                                type="button"
                                disabled={loadingMore}
                                onClick={() => fetchWallpapers(page + 1, true)}
                                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 bg-[#15151E] px-8 text-sm font-semibold text-white transition-all hover:border-[#9B7AFF] hover:bg-[#9B7AFF]/15 disabled:opacity-60"
                            >
                                {loadingMore ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin text-[#9B7AFF]" />
                                        <span>Loading more...</span>
                                    </>
                                ) : (
                                    <span>Load more wallpapers</span>
                                )}
                            </button>
                        </div>
                    )}
                </>
            )}

            {/* Full Image Preview Modal */}
            {selectedImage && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedImage.title}
                    onClick={() => setSelectedImage(null)}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6 animate-fade-in"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#15151E] shadow-2xl"
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4 sm:px-6">
                            <div className="min-w-0">
                                <h3 className="truncate text-base font-bold text-white sm:text-lg">
                                    {selectedImage.title}
                                </h3>
                                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                                    <span className="inline-flex items-center gap-1">
                                        <User size={12} className="text-[#9B7AFF]" />
                                        {selectedImage.creator_url ? (
                                            <a
                                                href={selectedImage.creator_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="hover:text-white hover:underline"
                                            >
                                                {selectedImage.creator}
                                            </a>
                                        ) : (
                                            selectedImage.creator
                                        )}
                                    </span>
                                    {selectedImage.width && selectedImage.height && (
                                        <span>
                                            {selectedImage.width} × {selectedImage.height}
                                        </span>
                                    )}
                                    {selectedImage.license && (
                                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-300">
                                            {selectedImage.license}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedImage(null)}
                                aria-label="Close preview"
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition-colors hover:border-white/25 hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Modal Image Body */}
                        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[#08080D] p-3 sm:p-6">
                            <img
                                src={selectedImage.url}
                                alt={selectedImage.title}
                                className="max-h-[65vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
                            />
                        </div>

                        {/* Modal Action Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => onToggleFavorite?.(selectedImage)}
                                    className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all ${isFavorite(selectedImage.id)
                                        ? "border-[#9B7AFF] bg-[#9B7AFF]/15 text-[#C8B8FF]"
                                        : "border-white/15 bg-white/5 text-white hover:border-[#9B7AFF]/60"
                                        }`}
                                >
                                    <Heart
                                        size={16}
                                        className={
                                            isFavorite(selectedImage.id)
                                                ? "fill-[#9B7AFF] text-[#9B7AFF]"
                                                : ""
                                        }
                                    />
                                    <span>
                                        {isFavorite(selectedImage.id) ? "Saved" : "Favorite"}
                                    </span>
                                </button>

                                <a
                                    href={selectedImage.foreign_landing_url || selectedImage.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-sm font-medium text-gray-200 transition-colors hover:border-white/30 hover:text-white"
                                >
                                    <ExternalLink size={15} />
                                    <span className="hidden sm:inline">Original</span>
                                </a>
                            </div>

                            <button
                                type="button"
                                disabled={downloadingId === selectedImage.id}
                                onClick={() => handleDownload(selectedImage)}
                                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#9B7AFF] px-6 text-sm font-semibold text-[#08080D] transition-all hover:bg-[#B297FF] disabled:opacity-70"
                            >
                                {downloadingId === selectedImage.id ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Download size={16} />
                                )}
                                <span>Download</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}