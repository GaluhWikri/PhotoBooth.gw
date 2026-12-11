import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from './Navbar';
import { supabase } from '../lib/supabaseClient';

export type LayoutType = 'strip-2' | 'strip-4' | 'grid-4' | 'grid-6' | 'duo-4';

export interface LayoutConfig {
    id: string;
    type: LayoutType;
    title: string;
    description: string;
    photoCount: number;
    aspectRatio: number; // width / height
    cssClass: string; // for preview styling
    previewImage: string;
}

// Layout kolaborasi: kolom 1 diisi user pertama, kolom 2 diisi lewat share link.
export const DUO_LAYOUT: LayoutConfig = {
    id: 'duo-4',
    type: 'duo-4',
    title: 'Duo Split',
    description: 'Size 4 x 6 (2 Kolom x 4 Pose)',
    photoCount: 8,
    aspectRatio: 2 / 3, // 4x6
    cssClass: 'duo-4',
    previewImage: '/LayoutType/type 5.svg'
};

export const DEFAULT_LAYOUTS: LayoutConfig[] = [
    {
        id: 'strip-4',
        type: 'strip-4',
        title: 'The Signature',
        description: 'Size 2 x 6 Strip (4 Pose)',
        photoCount: 4,
        aspectRatio: 1 / 3, // 2x6
        cssClass: 'strip-4',
        previewImage: '/LayoutType/type 1.png'
    },
    {
        id: 'strip-2',
        type: 'strip-2',
        title: 'Portrait Mode',
        description: 'Size 6 x 2 Strip (2 Pose)',
        photoCount: 2,
        aspectRatio: 1 / 3, // 2x6
        cssClass: 'strip-2',
        previewImage: '/LayoutType/type 2.png'
    },
    {
        id: 'grid-6',
        type: 'grid-6',
        title: 'Mix & Match',
        description: 'Size 6 x 4 Strip (6 Pose)',
        photoCount: 6,
        aspectRatio: 2 / 3, // 4x6
        cssClass: 'grid-6',
        previewImage: '/LayoutType/type 3.png'
    },
    {
        id: 'grid-4',
        type: 'grid-4',
        title: 'Quad Grid',
        description: 'Size 6 x 4 Strip (4 Pose)',
        photoCount: 4,
        aspectRatio: 2 / 3, // 4x6
        cssClass: 'grid-4',
        previewImage: '/LayoutType/type 4.png'
    },
    DUO_LAYOUT,
];

interface ChooseLayoutProps {
    onSelect: (layout: LayoutConfig) => void;
    onNavigate: (page: string) => void;
}


const ChooseLayout: React.FC<ChooseLayoutProps> = ({ onSelect, onNavigate }) => {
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
        const fetchLayouts = async () => {
            try {
                // Check if Supabase is configured
                const { data, error } = await supabase
                    .from('layouts')
                    .select('*')
                    .order('display_order', { ascending: true });

                if (error) {
                    console.error('Supabase fetch error:', error.message);
                    setLayouts(DEFAULT_LAYOUTS);
                } else if (data && data.length > 0) {
                    console.log('✅ Loaded layouts from Supabase:', data.length);
                    const mappedLayouts: LayoutConfig[] = (data as unknown as {
                        id: string;
                        type: LayoutType;
                        title: string;
                        description: string;
                        photo_count: number;
                        aspect_ratio: number;
                        css_class: string;
                        preview_image_url: string;
                    }[]).map((item) => ({
                        id: item.id,
                        type: item.type as LayoutType,
                        title: item.title,
                        description: item.description,
                        photoCount: item.photo_count,
                        aspectRatio: item.aspect_ratio,
                        cssClass: item.css_class,
                        previewImage: item.preview_image_url
                    }));
                    // Layout yang hanya ada di kode (mis. Duo Split) tetap tampil
                    // meski belum di-seed ke tabel Supabase.
                    const merged = [...mappedLayouts];
                    DEFAULT_LAYOUTS.forEach((defaultLayout) => {
                        if (!merged.some((layout) => layout.id === defaultLayout.id)) {
                            merged.push(defaultLayout);
                        }
                    });
                    setLayouts(merged);
                } else {
                    console.warn('⚠️ Layouts table is empty, using bundled layouts.');
                    setLayouts(DEFAULT_LAYOUTS);
                }
            } catch (err) {
                console.error('Error connecting to Supabase:', err);
                setLayouts(DEFAULT_LAYOUTS);
            } finally {
                setIsLoading(false);
            }
        };

        fetchLayouts();
    }, []);

    return (
        <div className="min-h-screen bg-[#F0F7FF] flex flex-col">
            <Navbar onNavigate={onNavigate} activePage="layout-selection" />

            <div className="flex-grow flex flex-col items-center justify-center p-8">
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
                                            <div className="relative transition-all bg-stone-100 shadow-inner border-4 border-white box-content">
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

                        {/* Desktop Grid View (>= md breakpoint) */}
                        <div className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
                            {layouts.map((layout, index) => (
                                <div
                                    key={layout.id}
                                    className="opacity-0 animate-fade-in-up"
                                    style={{ animationDelay: `${index * 0.15}s` }}
                                >
                                    <button
                                        onClick={() => onSelect(layout)}
                                        className="group flex flex-col items-center gap-6 transition-all hover:scale-105 hover:rotate-1 duration-300"
                                    >
                                        <div className="relative transition-all bg-stone-100 shadow-inner border-4 border-white box-content">
                                            <img
                                                src={layout.previewImage}
                                                alt={layout.title}
                                                className="w-full h-full object-contain"
                                                style={{
                                                    height: '320px',
                                                    width: 'auto'
                                                }}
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
                        onClick={() => onNavigate('landing')}
                        className="w-12 h-12 rounded-full border border-stone-300 flex items-center justify-center text-stone-400 hover:text-stone-800 hover:border-stone-800 transition-all">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChooseLayout;
