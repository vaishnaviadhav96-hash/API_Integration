
import "./globals.css";

export const metadata = {
    title: "WALLORA | Discover Beautiful Wallpapers",
    description:
        "Explore curated, high-resolution wallpapers and photography powered by Openverse.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className="dark scroll-smooth">
            <body className="min-h-screen bg-[#08080D] text-white antialiased selection:bg-[#9B7AFF]/30 selection:text-white">
                {children}
            </body>
        </html>
    );
}
