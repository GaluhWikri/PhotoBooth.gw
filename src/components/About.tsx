import React, { useState } from 'react';
import Navbar from './Navbar';
import { Camera, Heart, Shield, Users, ChevronDown, HelpCircle } from 'lucide-react';

const About: React.FC = () => {
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

    const faqs = [
        {
            question: "Is PhotoBooth free to use?",
            answer: "Yes! PhotoBooth is completely free. You can take as many photos as you like and download them without any cost."
        },
        {
            question: "Do you store my photos?",
            answer: "No, we prioritize your privacy. All processing is done locally on your device in your browser. We do not store, access, or upload your photos to any external servers."
        },
        {
            question: "Can I use PhotoBooth on my mobile phone?",
            answer: "Absolutely! The PhotoBooth web application is fully responsive and works great on smartphones and tablets, allowing you to snap photos on the go."
        },
        {
            question: "My camera isn't working. What should I do?",
            answer: "Please ensure you have allowed camera permissions in your browser settings. If denied previously, you may need to reset permissions for this site and reload the page."
        },
        {
            question: "Can I customize the photo strip?",
            answer: "Yes! You can choose from various background colors, textures, and add fun stickers to personalize your photo strip before downloading."
        }
    ];

    const toggleFaq = (index: number) => {
        setOpenFaqIndex(openFaqIndex === index ? null : index);
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-24 text-stone-800">
            <div className="pointer-events-none absolute -left-32 top-40 h-80 w-80 rounded-full bg-sky-200/40 blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-blue-300/25 blur-[120px]" />

            <Navbar />

            <main className="relative z-10 mx-auto max-w-5xl px-6">
                <header className="pb-16 pt-4 text-center">
                    <span className="eyebrow">About / Our Story</span>
                    <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
                        About Photobooth
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-stone-600">
                        Capturing moments, creating memories. We bring the fun of traditional photobooths to the digital world.
                    </p>
                </header>

                {/* Features Grid */}
                <div className="mb-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { icon: Camera, title: 'High Quality', desc: 'Crystal clear photo capture' },
                        { icon: Users, title: 'Shareable', desc: 'Easy sharing with friends' },
                        { icon: Heart, title: 'Made with Love', desc: 'Crafted for best experience' },
                        { icon: Shield, title: 'Privacy First', desc: 'Your photos stay locally' },
                    ].map((feature, i) => (
                        <div key={i} className="panel group p-6 transition-transform duration-300 hover:-translate-y-1">
                            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors duration-300 group-hover:bg-blue-600 group-hover:text-white">
                                <feature.icon className="h-5 w-5" />
                            </div>
                            <h3 className="text-base font-semibold text-stone-900">{feature.title}</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{feature.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Main Content */}
                <div className="mb-24 grid items-center gap-10 md:grid-cols-12">
                    <div className="md:col-span-6">
                        <span className="eyebrow">The Story</span>
                        <h2 className="mt-3 font-serif text-4xl font-normal leading-[1.1] tracking-tight text-stone-900">
                            Our Story
                        </h2>
                        <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-stone-600">
                            <p>
                                Started as a passion project, PhotoBooth was created to bridge the gap between physical memory-making and digital convenience. We wanted to recreate that feeling of squeezing into a booth with friends, making silly faces, and waiting for the strip to print.
                            </p>
                            <p>
                                Our application provides a seamless, browser-based photobooth experience without the need for expensive equipment or software installation. Just allow camera access, and you're ready to snap!
                            </p>
                        </div>
                    </div>

                    <div className="md:col-span-6">
                        <div className="panel group rotate-1 p-4 transition-transform duration-500 hover:rotate-0">
                            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-blue-100 via-sky-50 to-white">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(37,99,235,0.18),transparent_55%)]" />
                                <img
                                    src="/icon.svg"
                                    alt="Photobooth app icon"
                                    className="relative h-28 w-28 drop-shadow-[0_26px_48px_rgba(29,78,216,0.45)] transition-transform duration-500 group-hover:scale-105 md:h-32 md:w-32"
                                />
                            </div>
                            <div className="flex items-center justify-between px-2 pb-1 pt-4">
                                <span className="font-serif text-lg text-stone-900">G.Studio</span>
                                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-stone-400">
                                    EST. 2025 / Bandung
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="mx-auto max-w-3xl">
                    <div className="mb-10 text-center">
                        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_14px_28px_-12px_rgba(37,99,235,0.85)]">
                            <HelpCircle className="h-5 w-5" />
                        </div>
                        <h2 className="font-serif text-4xl font-normal leading-[1.1] tracking-tight text-stone-900">
                            Frequently Asked Questions
                        </h2>
                        <p className="mt-3 text-[15px] text-stone-500">Everything you need to know about PhotoBooth.</p>
                    </div>

                    <div className="space-y-3">
                        {faqs.map((faq, index) => {
                            const isOpen = openFaqIndex === index;
                            return (
                                <div
                                    key={index}
                                    className={`overflow-hidden rounded-2xl border transition-all duration-300 ${isOpen
                                        ? 'border-blue-200 bg-white shadow-[0_24px_50px_-32px_rgba(37,99,235,0.55)]'
                                        : 'border-white/70 bg-white/75 hover:border-white hover:bg-white'
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleFaq(index)}
                                        aria-expanded={isOpen}
                                        className="flex w-full items-center justify-between gap-4 p-5 text-left focus:outline-none md:p-6"
                                    >
                                        <span className="text-[15px] font-semibold text-stone-900 md:text-base">
                                            {faq.question}
                                        </span>
                                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${isOpen ? 'rotate-180 bg-blue-600 text-white' : 'bg-stone-100 text-stone-500'}`}>
                                            <ChevronDown className="h-4 w-4" />
                                        </span>
                                    </button>
                                    <div
                                        className={`overflow-hidden px-5 text-sm leading-relaxed text-stone-600 transition-all duration-300 ease-in-out md:px-6 ${isOpen ? 'max-h-60 pb-6 opacity-100' : 'max-h-0 opacity-0'}`}
                                    >
                                        {faq.answer}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default About;
