import React from 'react';
import Navbar from './Navbar';
import { Shield, Lock, Eye, FileText } from 'lucide-react';

const POLICY_SECTIONS = [
    {
        id: 'data-collection',
        icon: Shield,
        title: 'Data Collection',
        body: 'We take your privacy seriously. This application is designed to function primarily client-side. We do not store your photos on our servers without your explicit permission. All image processing happens directly in your browser.',
    },
    {
        id: 'camera-access',
        icon: Lock,
        title: 'Camera Access',
        body: "To use the PhotoBooth features, we require access to your device's camera. This access is only used to display the live feed and capture photos at your request. We do not record or transmit video data in the background.",
    },
    {
        id: 'local-storage',
        icon: Eye,
        title: 'Local Storage',
        body: "We may use your browser's local storage to save your preferences (such as theme choice) or temporary photo data to prevent data loss upon refresh. You can clear this data at any time via your browser settings.",
    },
    {
        id: 'policy-changes',
        icon: FileText,
        title: 'Changes to This Policy',
        body: 'We may update our Privacy Policy from time to time. Thus, you are advised to review this page periodically for any changes. We will notify you of any changes by posting the new Privacy Policy on this page.',
    },
];

const PrivacyPolicy: React.FC = () => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-24 text-stone-800">
            <div className="pointer-events-none absolute -left-32 top-32 h-80 w-80 rounded-full bg-sky-200/40 blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 bottom-16 h-96 w-96 rounded-full bg-blue-300/25 blur-[120px]" />

            <Navbar />

            <main className="relative z-10 mx-auto max-w-4xl px-6">
                <header className="pb-12 pt-4 text-center">
                    <span className="eyebrow">Legal / Privacy</span>
                    <h1 className="mt-4 font-serif text-5xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
                        Privacy Policy
                    </h1>
                    <p className="mt-5 inline-flex items-center rounded-full border border-stone-200/80 bg-white/70 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-500">
                        Last updated: December 2023
                    </p>
                </header>

                <div className="grid items-start gap-8 lg:grid-cols-[200px_1fr]">
                    {/* Side index */}
                    <aside className="panel hidden p-5 lg:sticky lg:top-24 lg:block">
                        <p className="section-label mb-4">On this page</p>
                        <nav className="space-y-1">
                            {POLICY_SECTIONS.map((section, index) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="flex items-baseline gap-3 rounded-xl px-3 py-2 text-sm text-stone-500 transition-colors hover:bg-blue-50 hover:text-blue-700"
                                >
                                    <span className="font-mono text-[10px] text-stone-400">{String(index + 1).padStart(2, '0')}</span>
                                    {section.title}
                                </a>
                            ))}
                        </nav>
                    </aside>

                    <div className="panel divide-y divide-stone-200/70 p-6 md:p-10">
                        {POLICY_SECTIONS.map((section) => (
                            <section
                                key={section.id}
                                id={section.id}
                                className="scroll-mt-28 py-8 first:pt-0 last:pb-0"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                        <section.icon className="h-5 w-5" />
                                    </div>
                                    <h2 className="font-serif text-2xl leading-tight text-stone-900 md:text-[28px]">
                                        {section.title}
                                    </h2>
                                </div>
                                <p className="mt-4 text-[15px] leading-relaxed text-stone-600">
                                    {section.body}
                                </p>
                            </section>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrivacyPolicy;
