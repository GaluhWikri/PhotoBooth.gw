import React, { useState } from 'react';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import { Heart, Copy, CheckCircle2, Coffee } from 'lucide-react';

const Support: React.FC = () => {
    const [copied, setCopied] = useState(false);

    const accountNumber = "-";
    const accountName = "Galuh Wikri Ramadhan";
    const bankName = "Bank Negara Indonesia (BNI)";
    const bankLogoUrl = "https://image.cermati.com/c_fit,h_240,w_360/j4raialhhlftqq5c1uz0.webp";

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(accountNumber);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-20 text-stone-800">
            <AmbientBackground />

            <Navbar />

            <main className="relative z-10 mx-auto max-w-4xl px-4">
                {/* Header Section */}
                <header className="pb-12 pt-4 text-center">
                    <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-[0_18px_36px_-16px_rgba(37,99,235,0.9)]">
                        <Heart className="h-6 w-6 fill-white animate-heartbeat" />
                    </div>
                    <span className="eyebrow">Support / Buy Me a Coffee</span>
                    <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
                        Support the Creator
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-stone-600">
                        If you enjoy this PhotoBooth app and would like to support further development, you can donate via the account below.
                    </p>
                </header>

                {/* Main Card */}
                <div className="panel mb-6 p-6 md:p-10">
                    {/* Bank Card Design */}
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EF5A22] via-[#d94d1a] to-[#b83d12] p-6 shadow-[0_28px_50px_-24px_rgba(194,65,12,0.8)] md:p-8">
                        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border-[24px] border-white/10" />
                        <div className="pointer-events-none absolute -bottom-20 -left-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

                        <div className="relative z-10">
                            {/* Bank Logo */}
                            <div className="mb-8 flex items-center gap-3">
                                <div className="rounded-xl bg-white px-3 py-2">
                                    <img
                                        src={bankLogoUrl}
                                        alt="BNI Logo"
                                        className="h-8 w-auto object-contain"
                                    />
                                </div>
                                <div className="flex-1">
                                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-white/80">
                                        BANK NEGARA INDONESIA
                                    </p>
                                </div>
                            </div>

                            {/* Account Number */}
                            <div className="mb-6">
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/70">Account Number</span>
                                    <button
                                        type="button"
                                        onClick={handleCopy}
                                        className="group flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 backdrop-blur-sm transition-all duration-200 hover:bg-white/30 active:scale-95"
                                    >
                                        {copied ? (
                                            <>
                                                <CheckCircle2 className="h-4 w-4 text-green-200" />
                                                <span className="text-xs font-semibold text-green-100">Copied!</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4 text-white transition-transform group-hover:scale-110" />
                                                <span className="text-xs font-semibold text-white">Copy</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                                <p className="font-mono text-3xl font-medium tracking-[0.18em] text-white md:text-4xl">
                                    {accountNumber}
                                </p>
                            </div>

                            {/* Account Name */}
                            <div>
                                <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-white/70">Account Name</p>
                                <p className="text-lg font-semibold tracking-wide text-white md:text-xl">
                                    a.n {accountName}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info */}
                    <div className="mt-6 flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white">
                            <Coffee className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-base font-semibold text-stone-900">Thank you so much!</h4>
                            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                                If you liked this project and want to show support, you can treat me to a cup of coffee.
                                It's great fuel to keep me energized and building more useful projects!
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bank Details Summary */}
                <div className="panel p-6 md:p-7">
                    <h3 className="mb-5 text-center font-serif text-2xl text-stone-900">Informasi Transfer</h3>
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-4 text-center">
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">Bank</p>
                            <p className="text-sm font-semibold text-stone-800">{bankName}</p>
                        </div>
                        <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-4 text-center">
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">Nomor Rekening</p>
                            <p className="font-mono text-sm font-semibold text-stone-800">{accountNumber}</p>
                        </div>
                        <div className="rounded-2xl border border-stone-100 bg-stone-50/80 p-4 text-center">
                            <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-500">Atas Nama</p>
                            <p className="text-sm font-semibold text-stone-800">{accountName}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Message */}
                <div className="mt-10 text-center">
                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500">
                        Made with <Heart className="h-3.5 w-3.5 fill-red-400 text-red-400 animate-heartbeat" /> by {accountName}
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Support;
