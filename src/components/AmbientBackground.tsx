import React from 'react';

/**
 * Glow ambien yang sama dengan halaman utama. Diletakkan sebagai lapisan absolute
 * di dalam kontainer `relative`; konten halaman diberi `relative z-10` agar tetap di atasnya.
 */
const AmbientBackground: React.FC = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-300/25 blur-[130px] animate-breathe md:h-[520px] md:w-[1050px]" />
    <div className="absolute -left-40 top-1/4 h-[320px] w-[320px] rounded-full bg-sky-200/30 blur-[100px]" />
    <div className="absolute -right-40 bottom-1/4 h-[320px] w-[320px] rounded-full bg-indigo-200/25 blur-[100px]" />
  </div>
);

export default AmbientBackground;
