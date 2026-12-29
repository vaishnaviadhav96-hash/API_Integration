"use client";

import { useEffect, useState } from "react";

import Navbar from "./Components/navbar";
import Hero from "./Components/Hero";
import Categories from "./Components/Categories";
import ImageGallery from "./Components/ImageGallery";
import Footer from "./Components/Footer";

const FAVORITES_KEY = "wallora_favorites";

export default function Home() {
    const [query, setQuery] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [favorites, setFavorites] = useState([]);
    const [favoritesLoaded, setFavoritesLoaded] = useState(false);
    const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

    // Load saved favorites from localStorage on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem(FAVORITES_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    setFavorites(parsed);
                }
            }
        } catch {
            // Ignore storage read errors
        } finally {
            setFavoritesLoaded(true);
        }
    }, []);

    // Persist favorites to localStorage whenever they change
    useEffect(() => {
        if (!favoritesLoaded) return;
        try {
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        } catch {
            // Ignore storage write errors
        }
    }, [favorites, favoritesLoaded]);

    function handleSearch(value = query) {
        const cleaned = value.trim();
        setQuery(value);
        setSearchTerm(cleaned);
        setActiveCategory("All");
        setShowFavoritesOnly(false);

        document.getElementById("explore")?.scrollIntoView({
            behavior: "smooth",
        });
    }

    function handleCategorySelect(category) {
        setActiveCategory(category);
        setSearchTerm("");
        setQuery("");
        setShowFavoritesOnly(false);

        document.getElementById("explore")?.scrollIntoView({
            behavior: "smooth",
        });
    }

    function handleToggleFavorite(image) {
        setFavorites((prev) => {
            const exists = prev.some((item) => item.id === image.id);
            if (exists) {
                return prev.filter((item) => item.id !== image.id);
            }
            return [image, ...prev];
        });
    }

    function handleToggleFavoritesView() {
        setShowFavoritesOnly((prev) => !prev);
    }

    function handleDiscover() {
        setShowFavoritesOnly(false);
        document.getElementById("explore")?.scrollIntoView({
            behavior: "smooth",
        });
    }

    function handleClearSearch() {
        setQuery("");
        setSearchTerm("");
    }

    return (
        <div className="flex min-h-screen flex-col bg-[#08080D] text-white">
            <Navbar
                favoritesCount={favorites.length}
                showFavoritesOnly={showFavoritesOnly}
                onToggleFavorites={handleToggleFavoritesView}
                onDiscover={handleDiscover}
            />

            <main className="flex-1">
                <Hero query={query} setQuery={setQuery} onSearch={handleSearch} />

                <Categories
                    activeCategory={activeCategory}
                    onSelect={handleCategorySelect}
                    showFavoritesOnly={showFavoritesOnly}
                />

                <ImageGallery
                    activeCategory={activeCategory}
                    setActiveCategory={setActiveCategory}
                    searchTerm={searchTerm}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    showFavoritesOnly={showFavoritesOnly}
                    setShowFavoritesOnly={setShowFavoritesOnly}
                    onClearSearch={handleClearSearch}
                />
            </main>

            <Footer />
        </div>
    );
}