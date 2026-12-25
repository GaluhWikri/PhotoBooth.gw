import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import { fetchLayouts, type LayoutConfig } from '../lib/layouts';
import { navigate } from '../lib/router';

interface ChooseLayoutProps {
    onSelect: (layout: LayoutConfig) => void;
}

const isPopular = (type: string): boolean => type === 'strip-4' || type === 'grid-6';

const ChooseLayout: React.FC<ChooseLayoutProps> = ({ onSelect }) => {
    const [layouts, setLayouts] = useState<LayoutConfig[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);

    // Navigation functions for mobile carousel
    const handlePrev = () => {
        setCurrentIndex((prev) => (prev === 0 ? layouts.length - 1 : prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev === layouts.length - 1 ? 0 : prev + 1));
    };

    useEffect(() => {
        let cancelled = false;
        fetchLayouts().then((rows) => {
            if (cancelled) return;
            setLayouts(rows);
            setIsLoading(false);
        });
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F0F7FF] text-stone-800">
            <AmbientBackground />

            <Navbar />

            <main className="relative z-10 flex flex-grow flex-col items-center justify-center px-6 pb-12 pt-2 md:px-10">
                <header className="mb-10 text-center md:mb-14">
                    <span className="eyebrow">Step 01 / Pick a Format</span>
                    <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
                        Choose Your Layout
                    </h1>
                    <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-stone-600">
                        Select from our collection of photo booth layouts.
                    </p>
                </header>

                {isLoading ? (
                    <div className="grid w-full max-w-5xl grid-cols-2 gap-4 md:grid-cols-4" aria-label="Memuat layout">
                        {[0, 1, 2, 3].map((item) => (
                            <div key={item} className="panel animate-pulse p-4">
                                <div className="h-[200px] rounded-2xl bg-stone-100 md:h-[240px]" />
                                <div className="mx-auto mt-4 h-4 w-24 rounded-full bg-stone-100" />
                                <div className="mx-auto mt-2 h-3 w-16 rounded-full bg-stone-100/80" />
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Mobile Carousel View (< md breakpoint) */}
                        <div className="relative mx-auto w-full max-w-sm px-14 md:hidden">
                            {layouts.length > 0 && (
                                <>
                                    {/* Carousel Container */}
                                    <div className="opacity-0 animate-fade-in-up">
                                        <button
                                            type="button"
                                            onClick={() => onSelect(layouts[currentIndex])}
                                            className="group flex w-full flex-col items-center gap-5 py-2 transition-all duration-300"
                                        >
                                            <div className="relative flex h-[320px] w-full items-center justify-center">
                                                <img
                                                    src={layouts[currentIndex].previewImage}
                                                    alt={layouts[currentIndex].title}
                                                    className="h-full w-auto max-w-full rounded-xl object-contain drop-shadow-[0_24px_44px_rgba(30,64,175,0.32)] transition-transform duration-300 group-hover:scale-[1.02]"
                                                />
                                                {isPopular(layouts[currentIndex].type) && (
                                                    <div className="absolute right-0 top-0 rotate-3 rounded-full bg-blue-600 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-white shadow-md">
                                                        Popular
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-center">
                                                <h3 className="font-serif text-xl text-stone-900">{layouts[currentIndex].title}</h3>
                                                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                                                    {layouts[currentIndex].description}
                                                </p>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Navigation Buttons */}
                                    <button
                                        type="button"
                                        onClick={handlePrev}
                                        className="absolute left-0 top-[130px] z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/90 text-stone-600 shadow-lg backdrop-blur transition-all hover:text-blue-600 active:scale-95"
                                        aria-label="Previous layout"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleNext}
                                        className="absolute right-0 top-[130px] z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/90 text-stone-600 shadow-lg backdrop-blur transition-all hover:text-blue-600 active:scale-95"
                                        aria-label="Next layout"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    {/* Indicator Dots */}
                                    <div className="mt-6 flex justify-center gap-1.5">
                                        {layouts.map((_, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => setCurrentIndex(index)}
                                                className={`h-1.5 rounded-full transition-all ${index === currentIndex
                                                    ? 'w-6 bg-blue-600'
                                                    : 'w-1.5 bg-stone-300 hover:bg-stone-400'
                                                    }`}
                                                aria-label={`Go to layout ${index + 1}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Desktop: semua layout dalam satu baris, tanpa scroll */}
                        <div className="mx-auto hidden w-full max-w-6xl items-stretch justify-center gap-4 px-2 md:flex lg:gap-6">
                            {layouts.map((layout, index) => (
                                <div
                                    key={layout.id}
                                    className="min-w-0 flex-1 max-w-[210px] opacity-0 animate-fade-in-up"
                                    style={{ animationDelay: `${index * 0.15}s` }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => onSelect(layout)}
                                        className="group flex h-full w-full flex-col items-center gap-5 p-2 transition-all duration-300 hover:-translate-y-1.5"
                                    >
                                        <div className="relative flex h-[220px] w-full items-center justify-center lg:h-[300px]">
                                            <img
                                                src={layout.previewImage}
                                                alt={layout.title}
                                                className="h-full w-auto max-w-full rounded-xl object-contain drop-shadow-[0_24px_44px_rgba(30,64,175,0.32)] transition-transform duration-300 group-hover:scale-[1.03]"
                                            />
                                            {isPopular(layout.type) && (
                                                <div className="absolute right-1 top-1 rotate-3 rounded-full bg-blue-600 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-white shadow-md">
                                                    Popular
                                                </div>
                                            )}
                                        </div>

                                        <div className="text-center">
                                            <h3 className="font-serif text-xl text-stone-900">{layout.title}</h3>
                                            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">
                                                {layout.description}
                                            </p>
                                        </div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <div className="mt-12 text-center">
                    <button type="button" onClick={() => navigate('landing')} className="btn-soft">
                        <ArrowLeft className="h-4 w-4" /> Back to home
                    </button>
                </div>
            </main>
        </div>
    );
};

export default ChooseLayout;
