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
      <div className="relative min-h-screen bg-[#F0F7FF] pb-16">
        <AmbientBackground />
        <Navbar />
        <div className="flex items-center justify-center gap-3 text-stone-600 py-24">
          <Loader2 className="w-5 h-5 animate-spin" /> Memuat strip...
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#F0F7FF] pb-16">
      <AmbientBackground />
      <Navbar />

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <div className="mt-8 mb-4">
          <button
            onClick={() => navigate('layout-selection')}
            className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors group px-4 py-2 rounded-full hover:bg-stone-100"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Buat strip baru</span>
          </button>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-serif text-stone-800 mb-3">
            {strip ? 'Your Photo Strip' : 'My Strips'}
          </h1>
          <p className="text-stone-600 italic">
            {strip
              ? 'Strip kamu sudah jadi — unduh atau buka lagi kapan saja.'
              : 'Belum ada strip yang jadi. Pilih layout dan mulai foto pertama kamu.'}
          </p>
        </div>

        {strip ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 flex justify-center">
              <div className="relative bg-white p-3 shadow-2xl rounded-sm border border-stone-200 max-w-full">
                <img
                  src={strip.dataUrl}
                  alt={`Strip ${strip.layoutTitle}`}
                  className="block w-auto max-h-[55vh] lg:max-h-[70vh] max-w-full rounded-sm"
                />
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white/70 border border-white/60 rounded-3xl p-6 space-y-1">
                <h2 className="text-2xl font-serif text-stone-800">{strip.layoutTitle}</h2>
                <p className="text-sm text-stone-600">
                  {strip.photoCount} foto · {formatDate(strip.createdAt)}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleDownload}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-blue-500 text-white font-semibold shadow-lg hover:bg-blue-600 transition-colors"
                >
                  <Download className="w-5 h-5" /> Download Strip
                </button>

                {strip.shareUrl && (
                  <button
                    onClick={handleCopyLink}
                    className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-stone-800 text-white font-semibold shadow-lg hover:bg-black transition-colors"
                  >
                    {copied ? <Check className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
                    {copied ? 'Link tersalin' : 'Salin link strip'}
                  </button>
                )}

                <button
                  onClick={() => navigate('layout-selection')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-stone-700 border border-stone-200 font-medium hover:bg-stone-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4" /> Buat layout lain
                </button>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Strip tersimpan di browser ini (maksimal 8 strip terakhir). Menghapus data situs akan menghapus
                riwayat ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <button
              onClick={() => navigate('layout-selection')}
              className="inline-flex items-center gap-3 bg-stone-800 hover:bg-black text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-5 h-5" /> Pilih Layout
            </button>
          </div>
        )}

        {gallery.length > 0 && (
          <div className="mt-16">
            <div className="flex items-end justify-between mb-6">
              <h2 className="text-2xl font-serif text-stone-800">Riwayat strip</h2>
              <span className="text-sm text-stone-500">{gallery.length}/8 tersimpan</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {gallery.map((item) => (
                <div
                  key={item.id}
                  className={`group relative rounded-xl overflow-hidden bg-white shadow-md border transition-all ${
                    item.id === strip?.id
                      ? 'border-blue-400 ring-2 ring-blue-200'
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <button
                    onClick={() => navigate('result', { stripId: item.id }, { replace: true })}
                    className="block w-full bg-stone-100"
                    title={item.layoutTitle}
                  >
                    {/* Rasio seragam supaya grid tidak bergerigi meski strip 2x6 vs 4x6. */}
                    <img
                      src={item.dataUrl}
                      alt={item.layoutTitle}
                      className="w-full aspect-[3/4] object-contain"
                    />
                  </button>
                  <div className="px-3 py-2">
                    <p className="text-xs font-semibold text-stone-700 truncate">{item.layoutTitle}</p>
                    <p className="text-[11px] text-stone-600">{formatDate(item.createdAt)}</p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-500 transition-all"
                    title="Hapus strip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StripResult;
