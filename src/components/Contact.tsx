import React from 'react';
import Navbar from './Navbar';
import { Mail, MapPin, Send, Instagram, Github, ArrowUpRight } from 'lucide-react';

const Contact: React.FC = () => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-24 text-stone-800">
            <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-sky-200/40 blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-blue-300/25 blur-[120px]" />

            <Navbar />

            <main className="relative z-10 mx-auto max-w-5xl px-6">
                <header className="pb-12 pt-4 text-center">
                    <span className="eyebrow">Contact / Say Hello</span>
                    <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
                        Get in Touch
                    </h1>
                    <p className="mx-auto mt-5 max-w-lg text-[15px] leading-relaxed text-stone-600">
                        Have questions or suggestions? We'd love to hear from you.
                    </p>
                </header>

                <div className="grid gap-6 md:grid-cols-12">
                    {/* Contact Info */}
                    <div className="space-y-5 md:col-span-5">
                        <div className="relative overflow-hidden rounded-[2rem] bg-blue-600 p-7 text-white shadow-[0_30px_60px_-30px_rgba(37,99,235,0.9)] md:p-8">
                            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
                            <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-sky-300/20 blur-2xl" />

                            <div className="relative z-10">
                                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-blue-100/80">Studio Line</span>
                                <h3 className="mb-6 mt-2 font-serif text-2xl">Contact Information</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                                        <Mail className="h-5 w-5 shrink-0 text-blue-100" />
                                        <a href="mailto:galuhwikri05@gmail.com" className="break-all text-sm font-medium hover:underline">
                                            galuhwikri05@gmail.com
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                                        <Instagram className="h-5 w-5 shrink-0 text-blue-100" />
                                        <a href="https://instagram.com/galuh.wikri" target="_blank" rel="noopener noreferrer" className="text-sm font-medium hover:underline">
                                            @galuh.wikri
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                                        <MapPin className="h-5 w-5 shrink-0 text-blue-100" />
                                        <span className="text-sm font-medium">Bandung, Indonesia</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="panel p-6 md:p-7">
                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                <Github className="h-5 w-5" />
                            </div>
                            <h3 className="text-base font-semibold text-stone-900">Check out our Github</h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
                                See how this project was built and contribute to the code.
                            </p>
                            <a
                                href="https://github.com/GaluhWikri"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
                            >
                                Visit Github Profile <ArrowUpRight className="h-4 w-4" />
                            </a>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="panel p-7 md:col-span-7 md:p-8">
                        <span className="eyebrow">Write a Message</span>
                        <h3 className="mb-6 mt-2 font-serif text-2xl text-stone-900">Send us a note</h3>

                        <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-stone-700">First Name</label>
                                    <input type="text" className="field" placeholder="Galuh" />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-stone-700">Last Name</label>
                                    <input type="text" className="field" placeholder="Wikri" />
                                </div>
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-stone-700">Email</label>
                                <input type="email" className="field" placeholder="galuhwikri05@gmail.com" />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-medium text-stone-700">Message</label>
                                <textarea rows={5} className="field resize-none" placeholder="Write your message here..." />
                            </div>
                            <button type="submit" className="btn-primary w-full py-4">
                                <Send className="h-4 w-4" /> Send Message
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Contact;
