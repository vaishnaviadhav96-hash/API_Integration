export default function Footer() {
    return (
        <footer
            id="about"
            className="border-t border-white/[0.08] bg-[#08080D]"
        >
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
                <a
                    href="#home"
                    className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-[0.14em] text-white"
                >
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[#9B7AFF] to-[#6E48FF] text-xs font-black text-white">
                        W
                    </span>
                    <span>
                        WALLORA<span className="text-[#9B7AFF]">.</span>
                    </span>
                </a>

                <p className="max-w-md text-xs leading-relaxed text-gray-400 sm:text-sm">
                    Discover high-resolution wallpapers and openly licensed photography
                    powered by{" "}
                    <a
                        href="https://openverse.org"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#9B7AFF] transition-colors hover:text-[#C4B0FF]"
                    >
                        Openverse
                    </a>
                    .
                </p>

                <p className="text-xs text-gray-500">
                    © 2026 WALLORA. All rights reserved.
                </p>
            </div>
        </footer>
    );
}