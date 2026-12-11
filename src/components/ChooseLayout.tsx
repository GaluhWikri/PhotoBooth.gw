import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import { fetchLayouts, type LayoutConfig } from '../lib/layouts';
import { navigate } from '../lib/router';

interface ChooseLayoutProps {
    onSelect: (layout: LayoutConfig) => void;
}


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
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] flex flex-col">
            {/* Ambient glow, senada dengan halaman utama */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/40 blur-[110px] animate-breathe md:h-[600px] md:w-[1200px]" />
            <div className="pointer-events-none absolute -left-40 top-1/4 h-[320px] w-[320px] rounded-full bg-sky-300/40 blur-[90px]" />
            <div className="pointer-events-none absolute -right-40 bottom-1/4 h-[320px] w-[320px] rounded-full bg-indigo-300/40 blur-[90px]" />

            <Navbar />

            <div className="relative z-10 flex-grow flex flex-col items-center justify-center p-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-serif text-stone-800 mb-4">Choose Your Layout</h1>
                    <p className="text-stone-500 text-lg italic">Select from our collection of photo booth layouts</p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center my-10">
                        <Loader2 className="w-8 h-8 animate-spin text-stone-400" />
                    </div>
                ) : (
                    <>
                        {/* Mobile Carousel View (< md breakpoint) */}
                        <div className="md:hidden relative w-full max-w-sm mx-auto px-16">
                            {layouts.length > 0 && (
                                <>
                                    {/* Carousel Container */}
                                    <div className="opacity-0 animate-fade-in-up">
                                        <button
                                            onClick={() => onSelect(layouts[currentIndex])}
                                            className="group flex flex-col items-center gap-6 w-full"
                                        >
                                            <div className="relative transition-all">
                                                <img
                                                    src={layouts[currentIndex].previewImage}
                                                    alt={layouts[currentIndex].title}
                                                    className="w-full h-full object-contain"
                                                    style={{
                                                        height: '320px',
                                                        width: 'auto'
                                                    }}
                                                />
                                                {(layouts[currentIndex].type === 'strip-4' || layouts[currentIndex].type === 'grid-6') && (
                                                    <div className="absolute top-1 right-[-20px] rotate-6 bg-blue-500 text-white text-[10px] font-bold px-6 py-1 shadow-md z-10 rounded-2xl">
                                                        POPULAR
                                                    </div>
                                                )}
                                            </div>

                                            <div className="text-center">
                                                <h3 className="text-lg font-bold text-stone-800 mb-1">{layouts[currentIndex].title}</h3>
                                                <p className="text-xs text-stone-500 font-medium uppercase tracking-wide">{layouts[currentIndex].description}</p>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Navigation Buttons */}
                                    <button
                                        onClick={handlePrev}
                                        className="absolute left-0 top-[140px] w-12 h-12 rounded-full bg-white shadow-lg border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-all active:scale-95 z-10"
                                        aria-label="Previous layout"
                                    >
                                        <ChevronLeft className="w-6 h-6" />
                                    </button>
                                    <button
                                        onClick={handleNext}
                                        className="absolute right-0 top-[140px] w-12 h-12 rounded-full bg-white shadow-lg border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-50 hover:text-stone-900 transition-all active:scale-95 z-10"
                                        aria-label="Next layout"
                                    >
                                        <ChevronRight className="w-6 h-6" />
                                    </button>

                                    {/* Indicator Dots */}
                                    <div className="flex justify-center gap-2 mt-6">
                                        {layouts.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentIndex(index)}
                                                className={`w-2 h-2 rounded-full transition-all ${index === currentIndex
                                                    ? 'bg-blue-500 w-6'
                                                    : 'bg-stone-300 hover:bg-stone-400'
                                                    }`}
                                                aria-label={`Go to layout ${index + 1}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Desktop: semua layout dalam satu baris, tanpa scroll — lebar kartu dibagi rata */}
                        <div className="hidden md:flex w-full max-w-7xl mx-auto items-start justify-center gap-4 lg:gap-8 px-2">
                            {layouts.map((layout, index) => (
                                <div
                                    key={layout.id}
                                    className="min-w-0 flex-1 max-w-[200px] opacity-0 animate-fade-in-up"
                                    style={{ animationDelay: `${index * 0.15}s` }}
                                >
                                    <button
                                        onClick={() => onSelect(layout)}
                                        className="group flex w-full flex-col items-center gap-6 transition-all hover:scale-105 hover:rotate-1 duration-300"
                                    >
                                        <div className="relative flex h-[220px] lg:h-[300px] w-fit items-center justify-center transition-all">
                                            <img
                                                src={layout.previewImage}
                                                alt={layout.title}
                                                className="h-full w-auto max-w-full object-contain"
                                            />
                                            {(layout.type === 'strip-4' || layout.type === 'grid-6') && (
                                                <div className="absolute top-1 right-[-20px] rotate-6 bg-blue-500 text-white text-[10px] font-bold px-6 py-1 shadow-md z-10 rounded-2xl">
                                                    POPULAR
                                                </div>
                                            )}
                                        </div>

                                        <div className="text-center">
                                            <h3 className="text-lg font-bold text-stone-800 mb-1">{layout.title}</h3>
                                            <p className="text-xs text-stone-500 font-medium uppercase tracking-wide">{layout.description}</p>
                                        </div>
                                    </button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                <div className="mt-16 text-center">
                    <button
                        onClick={() => navigate('landing')}
                        className="w-12 h-12 rounded-full border border-stone-300 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:border-stone-800 transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChooseLayout;
