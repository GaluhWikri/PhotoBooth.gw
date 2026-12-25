import React, { useState } from 'react';
import { Github, Menu, X } from 'lucide-react';
import { navigate, useRoute, type Page } from '../lib/router';

const NAV_LINKS: { page: Page; label: string }[] = [
    { page: 'landing', label: 'Home' },
    { page: 'about', label: 'About' },
    { page: 'privacy', label: 'Privacy Policy' },
    { page: 'contact', label: 'Contact' },
    { page: 'support', label: 'Support' },
];

const Navbar: React.FC = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const activePage = useRoute().page;

    const handleNavigation = (page: Page) => {
        navigate(page);
        setIsMobileMenuOpen(false);
    };

    return (
        <nav className="relative z-50 px-4 pt-6 mb-8">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/80 bg-white/80 px-4 py-2.5 shadow-[0_18px_50px_-28px_rgba(37,99,235,0.55)] backdrop-blur-xl md:px-6">
                <button
                    type="button"
                    onClick={() => handleNavigation('landing')}
                    className="font-serif text-2xl leading-none tracking-tight text-stone-900 transition-colors hover:text-blue-600"
                >
                    photobooth
                </button>

                {/* Desktop Menu */}
                <div className="hidden items-center gap-1 md:flex">
                    {NAV_LINKS.map((link) => (
                        <button
                            key={link.page}
                            type="button"
                            onClick={() => handleNavigation(link.page)}
                            className={`rounded-full px-3.5 py-2 text-[13px] font-medium lowercase tracking-wide transition-colors ${activePage === link.page
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-stone-500 hover:bg-stone-100/80 hover:text-stone-900'
                                }`}
                        >
                            {link.label.toLowerCase()}
                        </button>
                    ))}
                    <span className="mx-1.5 h-5 w-px bg-stone-200" aria-hidden />
                    <button
                        type="button"
                        onClick={() => handleNavigation('layout-selection')}
                        className={`ml-1 rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${activePage === 'layout-selection'
                            ? 'bg-blue-600 text-white shadow-[0_10px_20px_-10px_rgba(37,99,235,0.9)]'
                            : 'bg-stone-900 text-white hover:-translate-y-0.5 hover:bg-blue-600'
                            }`}
                    >
                        choose layout
                    </button>
                </div>

                <div className="flex items-center gap-1.5">
                    <a
                        href="https://github.com/GaluhWikri/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub profile"
                        className="hidden h-9 w-9 items-center justify-center rounded-full border border-stone-200/80 text-stone-500 transition-colors hover:border-stone-300 hover:text-stone-900 sm:flex"
                    >
                        <Github className="h-[18px] w-[18px]" />
                    </a>

                    {/* Mobile Menu Toggle */}
                    <button
                        type="button"
                        aria-label="Toggle menu"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200/80 text-stone-600 transition-colors hover:bg-stone-50 md:hidden"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isMobileMenuOpen && (
                <div className="absolute left-0 top-full mt-2 w-full px-4 md:hidden">
                    <div className="flex flex-col gap-1 overflow-hidden rounded-[1.75rem] border border-white/80 bg-white/95 p-3 shadow-[0_28px_60px_-30px_rgba(37,99,235,0.5)] backdrop-blur-xl">
                        {NAV_LINKS.map((link) => (
                            <button
                                key={link.page}
                                type="button"
                                onClick={() => handleNavigation(link.page)}
                                className={`rounded-2xl px-4 py-3 text-left text-sm font-medium transition-all ${activePage === link.page
                                    ? 'bg-blue-50 text-blue-700'
                                    : 'text-stone-600 hover:bg-stone-50'
                                    }`}
                            >
                                {link.label}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => handleNavigation('layout-selection')}
                            className={`mt-1 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all ${activePage === 'layout-selection'
                                ? 'bg-blue-600 text-white'
                                : 'bg-stone-900 text-white hover:bg-blue-600'
                                }`}
                        >
                            Choose Layout
                        </button>
                        <a
                            href="https://github.com/GaluhWikri/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium text-stone-600 transition-all hover:bg-stone-50"
                        >
                            <Github className="h-[18px] w-[18px]" /> Visit Github
                        </a>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
