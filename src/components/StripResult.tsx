import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Check, Download, Link2, Trash2, Sparkles, Loader2 } from 'lucide-react';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import { deleteStrip, listStrips, type FinishedStrip } from '../lib/stripGallery';
import { navigate } from '../lib/router';

interface StripResultProps {
  /** Strip yang dibuka (dari /result/:stripId); null = tampilkan strip terbaru / galeri kosong. */
  stripId: string | null;
}

const formatDate = (timestamp: number): string =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));

const StripResult: React.FC<StripResultProps> = ({ stripId }) => {
  const [gallery, setGallery] = useState<FinishedStrip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const rows = await listStrips();
    setGallery(rows);
    setIsLoading(false);
    return rows;
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh, stripId]);

  const strip = stripId
    ? gallery.find((item) => item.id === stripId) ?? gallery[0] ?? null
    : gallery[0] ?? null;

  const handleDownload = () => {
    if (!strip) return;
    const link = document.createElement('a');
    link.download = `photostrip-gstudio-${strip.createdAt}.jpg`;
    link.href = strip.dataUrl;
    link.click();
  };

  const handleCopyLink = async () => {
    if (!strip?.shareUrl) return;
    try {
      await navigator.clipboard.writeText(strip.shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Salin link strip ini:', strip.shareUrl);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteStrip(id);
    await refresh();
  };

  // URL selalu menunjuk strip yang tampil: /result -> /result/<id> strip terbaru.
  useEffect(() => {
    if (isLoading) return;
    const shownId = (stripId && gallery.some((item) => item.id === stripId) ? stripId : gallery[0]?.id) ?? null;
    if (shownId !== stripId) navigate('result', shownId ? { stripId: shownId } : {}, { replace: true });
  }, [gallery, isLoading, stripId]);

  if (isLoading) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-16 text-stone-800">
        <AmbientBackground />
        <Navbar />
        <div className="relative z-10 flex items-center justify-center gap-3 py-24 text-stone-600">
          <Loader2 className="h-5 w-5 animate-spin" /> Memuat strip...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F0F7FF] pb-20 text-stone-800">
      <AmbientBackground />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-6xl px-4">
        <div className="mb-4 mt-4">
          <button
            type="button"
            onClick={() => navigate('layout-selection')}
            className="group inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-white/70 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Buat strip baru
          </button>
        </div>

        <header className="mb-10 text-center">
          <span className="eyebrow">Result / Studio Print</span>
          <h1 className="mt-3 font-serif text-4xl font-normal leading-[1.05] tracking-tight text-stone-900 md:text-6xl">
            {strip ? 'Your Photo Strip' : 'My Strips'}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-[15px] italic leading-relaxed text-stone-600">
            {strip
              ? 'Strip kamu sudah jadi. Unduh atau buka lagi kapan saja.'
              : 'Belum ada strip yang jadi. Pilih layout dan mulai foto pertama kamu.'}
          </p>
        </header>

        {strip ? (
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-7">
              <div className="max-w-full rounded-2xl border border-white/80 bg-white p-3.5 shadow-[0_36px_80px_-36px_rgba(30,64,175,0.5)]">
                <img
                  src={strip.dataUrl}
                  alt={`Strip ${strip.layoutTitle}`}
                  className="block max-h-[55vh] w-auto max-w-full rounded-xl lg:max-h-[70vh]"
                />
              </div>
            </div>

            <div className="space-y-5 lg:col-span-5">
              <div className="panel p-6">
                <span className="eyebrow">Layout</span>
                <h2 className="mt-2 font-serif text-3xl text-stone-900">{strip.layoutTitle}</h2>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-stone-500">
                  {strip.photoCount} foto / {formatDate(strip.createdAt)}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="btn-primary w-full py-4"
                >
                  <Download className="h-5 w-5" /> Download Strip
                </button>

                {strip.shareUrl && (
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-4 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-black active:translate-y-0 active:scale-[0.98]"
                  >
                    {copied ? <Check className="h-5 w-5" /> : <Link2 className="h-5 w-5" />}
                    {copied ? 'Link tersalin' : 'Salin link strip'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate('layout-selection')}
                  className="btn-soft w-full py-3.5"
                >
                  <Sparkles className="h-4 w-4" /> Buat layout lain
                </button>
              </div>

              <p className="px-1 text-xs leading-relaxed text-stone-500">
                Strip tersimpan di browser ini (maksimal 8 strip terakhir). Menghapus data situs akan menghapus
                riwayat ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="panel mx-auto max-w-md p-10 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <button
              type="button"
              onClick={() => navigate('layout-selection')}
              className="btn-primary px-8 py-4"
            >
              <Sparkles className="h-5 w-5" /> Pilih Layout
            </button>
          </div>
        )}

        {gallery.length > 0 && (
          <div className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Archive</span>
                <h2 className="mt-2 font-serif text-3xl text-stone-900">Riwayat strip</h2>
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-stone-500">
                {gallery.length}/8 tersimpan
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className={`group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 ${item.id === strip?.id
                    ? 'border-blue-400 ring-2 ring-blue-200'
                    : 'border-white/80 hover:border-blue-200 hover:shadow-[0_24px_48px_-28px_rgba(37,99,235,0.55)]'
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => navigate('result', { stripId: item.id }, { replace: true })}
                    className="block w-full bg-stone-100"
                    title={item.layoutTitle}
                  >
                    {/* Rasio seragam supaya grid tidak bergerigi meski strip 2x6 vs 4x6. */}
                    <img
                      src={item.dataUrl}
                      alt={item.layoutTitle}
                      className="aspect-[3/4] w-full object-contain"
                    />
                  </button>
                  <div className="px-3.5 py-3">
                    <p className="truncate text-xs font-semibold text-stone-800">{item.layoutTitle}</p>
                    <p className="mt-0.5 text-[11px] text-stone-500">{formatDate(item.createdAt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition-all hover:bg-red-500 focus:opacity-100 group-hover:opacity-100"
                    title="Hapus strip"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StripResult;
