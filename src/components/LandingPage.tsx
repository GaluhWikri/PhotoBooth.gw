import React, { useMemo, useEffect, useState } from 'react';
import Navbar from './Navbar';
import { Camera, Instagram } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { navigate } from '../lib/router';

const LandingPage: React.FC = () => {
    // Local fallback logic
    const stickerModules = import.meta.glob('/public/Stickers/*.png', { eager: true });
    const localStickerNames = Object.keys(stickerModules)
        .map(path => path.split('/').pop())
        .filter((name): name is string => typeof name === 'string');

    const [stickerUrls, setStickerUrls] = useState<string[]>([]);
    const [layoutImages, setLayoutImages] = useState<string[]>([]);

    useEffect(() => {
        const fetchAssets = async () => {
            try {
                // Fetch Stickers
                const { data: stickersData, error: stickersError } = await supabase
                    .from('stickers')
                    .select('url');

                if (stickersError || !stickersData || stickersData.length === 0) {
                    console.warn('LandingPage: Supabase stickers fetch error or empty, using local fallback.');
                    setStickerUrls(localStickerNames.map(name => `/Stickers/${name}`));
                } else {
                    setStickerUrls(stickersData.map((item: { url: string }) => item.url));
                }

                // Fetch Layouts
                const { data: layoutsData, error: layoutsError } = await supabase
                    .from('layouts')
                    .select('preview_image_url')
                    .order('id', { ascending: true });

                if (layoutsError || !layoutsData || layoutsData.length === 0) {
                    console.warn('LandingPage: Layouts fetch error or empty.');
                    setLayoutImages([]);
                } else {
                    setLayoutImages(layoutsData.map((item: { preview_image_url: string }) => item.preview_image_url));
                }
            } catch (err) {
                console.warn('LandingPage: Fetch failed, using fallback.', err);
                setStickerUrls(localStickerNames.map(name => `/Stickers/${name}`));
            }
        };

        fetchAssets();
    }, []);

    const randomStickers = useMemo(() => {
        if (stickerUrls.length === 0) return [];

        const shuffled = [...stickerUrls].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 12); // Pick 12 random stickers

        return selected.map(stickerUrl => ({
            src: stickerUrl,
            top: Math.random() * 100,
            left: Math.random() * 100,
            rotation: Math.random() * 90 - 45,
            scale: Math.random() * 0.5 + 0.5,
        }));
    }, [stickerUrls]);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] font-sans text-stone-800 selection:bg-blue-200">

            {/* Background Gradients */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/25 blur-[120px] animate-breathe md:h-[560px] md:w-[1100px]" />
            <div className="pointer-events-none absolute -left-32 top-24 h-72 w-72 rounded-full bg-sky-200/50 blur-[90px]" />
            <div className="pointer-events-none absolute -right-32 bottom-16 h-80 w-80 rounded-full bg-indigo-200/40 blur-[100px]" />

            {/* Random Sticker Background */}
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
                {randomStickers.map((sticker, index) => (
                    <img
                        key={index}
                        src={sticker.src}
                        alt="decorative sticker"
                        className="absolute opacity-0 transition-opacity duration-500 will-change-transform animate-fade-in-subtle"
                        style={{
                            top: `${sticker.top}%`,
                            left: `${sticker.left}%`,
                            transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
                            maxWidth: '150px',
                            width: '100%',
                            height: 'auto',
                            animationDelay: `${index * 0.1}s`
                        }}
                    />
                ))}
            </div>

            {/* Navbar */}
            <Navbar />

            {/* Hero Content */}
            <main className="relative z-10 flex min-h-[78vh] flex-col items-center justify-center px-4 pb-24 pt-4 text-center">

                {/* Main Title Area */}
                <div className="relative mb-7">
                    <span className="absolute -left-24 top-1/2 hidden -translate-y-1/2 font-mono text-[11px] uppercase tracking-[0.35em] text-stone-400 lg:block">EST.</span>
                    <h1 className="font-serif text-[clamp(4rem,12vw,9.5rem)] font-normal leading-[0.95] tracking-[-0.02em] text-stone-900">photobooth</h1>
                    <span className="absolute -right-24 top-1/2 hidden -translate-y-1/2 font-mono text-[11px] uppercase tracking-[0.35em] text-stone-400 lg:block">2025</span>
                </div>

                <p className="mx-auto mb-10 max-w-md text-[15px] font-medium leading-relaxed text-stone-600 md:text-base">
                    Keep the memory. Hold the magic.<br />Remember the love.
                </p>

                <button
                    onClick={() => navigate('layout-selection')}
                    className="btn-primary group px-10 py-4 text-base"
                >
                    START
                    <Camera className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-6" />
                </button>
            </main>

            {/* Floating Layouts - 4 Total (2 Left, 2 Right) */}
            {layoutImages.length >= 1 && (
                <div className="pointer-events-none absolute left-[10%] top-[20%] z-0 -translate-x-1/2 -translate-y-1/2 -rotate-6 animate-fade-in-up opacity-0 md:top-[33%] lg:left-[9%] lg:top-[37.5%]">
                    <img
                        src={layoutImages[3]}
                        alt="Layout 1"
                        className="h-[110px] w-auto animate-float-slow rounded-xl object-contain drop-shadow-[0_24px_40px_rgba(30,64,175,0.35)] sm:h-[150px] md:h-[32vh] lg:h-[min(48vh,23vw)]"
                    />
                </div>
            )}

            {layoutImages.length >= 2 && (
                <div className="pointer-events-none absolute left-[18%] top-[75%] z-0 -translate-x-1/2 -translate-y-1/2 rotate-3 animate-fade-in-up opacity-0 md:top-[73%] lg:top-[71.5%]" style={{ animationDelay: '0.2s' }}>
                    <img
                        src={layoutImages[1]}
                        alt="Layout 2"
                        className="h-[100px] w-auto animate-float-delayed rounded-xl object-contain drop-shadow-[0_24px_40px_rgba(30,64,175,0.35)] sm:h-[140px] md:h-[30vh] lg:h-[min(45vh,22vw)]"
                    />
                </div>
            )}

            {layoutImages.length >= 3 && (
                <div className="pointer-events-none absolute right-[10%] top-[20%] z-0 translate-x-1/2 -translate-y-1/2 rotate-6 animate-fade-in-up opacity-0 md:top-[33%] lg:right-[9%] lg:top-[37.5%]" style={{ animationDelay: '0.4s' }}>
                    <img
                        src={layoutImages[2]}
                        alt="Layout 3"
                        className="h-[110px] w-auto animate-float-slow rounded-xl object-contain drop-shadow-[0_24px_40px_rgba(30,64,175,0.35)] sm:h-[150px] md:h-[32vh] lg:h-[min(48vh,23vw)]"
                    />
                </div>
            )}

            {layoutImages.length >= 4 && (
                <div className="pointer-events-none absolute right-[18%] top-[75%] z-0 translate-x-1/2 -translate-y-1/2 -rotate-3 animate-fade-in-up opacity-0 md:top-[70%] lg:top-[69.5%]" style={{ animationDelay: '0.6s' }}>
                    <img
                        src={layoutImages[0]}
                        alt="Layout 4"
                        className="h-[100px] w-auto animate-float-delayed rounded-xl object-contain drop-shadow-[0_24px_40px_rgba(30,64,175,0.35)] sm:h-[140px] md:h-[30vh] lg:h-[min(45vh,22vw)]"
                    />
                </div>
            )}

            <div className="absolute bottom-5 left-0 z-10 w-full px-4 text-center">
                <a
                    href="https://instagram.com/galuh.wikri"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500 backdrop-blur-md transition-colors hover:text-blue-600"
                >
                    <Instagram className="h-3.5 w-3.5" />
                    Follow on instagram <span className="font-medium text-stone-800">@galuh.wikri</span>
                </a>
            </div>

        </div>
    );
};

export default LandingPage;
