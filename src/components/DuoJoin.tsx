import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Download, ImageIcon, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import CameraComponent from './Camera';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import PhotoStrip, { PhotoStripHandle, PhotoShape } from './PhotoStrip';
import { DUO_LAYOUT } from '../lib/layouts';
import { navigate } from '../lib/router';
import { DUO_SLOTS, buildDuoShareUrl, fetchDuoSession, updateDuoColumn, type DuoStyle } from '../lib/duoSession';

interface Photo {
  id: string;
  dataUrl: string;
  timestamp: number;
  filter: string;
  isMirrored?: boolean;
}

interface DuoJoinProps {
  sessionId: string;
  onFinish: (dataUrl: string, shareUrl?: string) => void | Promise<void>;
}

const FALLBACK_STYLE: DuoStyle = {
  background: '#a59983ff',
  textColor: '#ffffff',
  photoShape: 'rect' as PhotoShape,
};

const toStoredPhoto = (dataUrl: string, prefix: string, index: number): Photo => ({
  id: `${prefix}-${index}`,
  dataUrl,
  timestamp: 0,
  filter: 'none',
  isMirrored: false,
});

const DuoJoin: React.FC<DuoJoinProps> = ({ sessionId, onFinish }) => {
  const [hostPhotos, setHostPhotos] = useState<Photo[]>([]);
  const [guestPhotos, setGuestPhotos] = useState<Photo[]>([]);
  const [style, setStyle] = useState<DuoStyle>(FALLBACK_STYLE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const stripRef = useRef<PhotoStripHandle>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    // Jaringan seluler sering gagal sekali di percobaan pertama; coba ulang sekali.
    const load = async (attempt: number): Promise<void> => {
      try {
        const session = await fetchDuoSession(sessionId);
        if (cancelled) return;
        if (!session) {
          setError('Link Duo tidak ditemukan. Mungkin sudah kedaluwarsa atau dihapus.');
          return;
        }
        setHostPhotos(session.hostPhotos.map((url, index) => toStoredPhoto(url, 'host', index)));
        setGuestPhotos(session.guestPhotos.map((url, index) => toStoredPhoto(url, 'guest', index)));
        setStyle(session.style);
      } catch (err) {
        if (cancelled) return;
        if (attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          if (!cancelled) await load(1);
          return;
        }
        setError(err instanceof Error ? `Gagal memuat sesi Duo: ${err.message}` : 'Gagal memuat sesi Duo.');
      }
    };

    load(0).finally(() => {
      if (!cancelled) setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [sessionId, reloadKey]);

  const stripPhotos = Array.from({ length: DUO_LAYOUT.photoCount }, (_, index) =>
    index < DUO_SLOTS ? hostPhotos[index] : guestPhotos[index - DUO_SLOTS]);

  const saveGuestColumn = async (nextPhotos: Photo[]) => {
    setIsSaving(true);
    setError(null);
    try {
      await updateDuoColumn(
        sessionId,
        'guest',
        nextPhotos.map((photo) => ({ dataUrl: photo.dataUrl, filter: photo.filter, isMirrored: photo.isMirrored })),
      );
      setIsSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim foto ke kolom 2.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCapture = (photoDataUrl: string, filter: string, isMirrored: boolean = true) => {
    if (guestPhotos.length >= DUO_SLOTS) return;
    const nextPhotos = [
      ...guestPhotos,
      { id: `${Date.now()}`, dataUrl: photoDataUrl, timestamp: Date.now(), filter, isMirrored },
    ];
    setGuestPhotos(nextPhotos);
    if (nextPhotos.length === DUO_SLOTS) {
      setShowCamera(false);
      saveGuestColumn(nextPhotos);
    }
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') handleCapture(e.target.result, 'none', false);
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  };

  const handleDownload = () => {
    stripRef.current?.download();
  };

  const handleViewResult = async () => {
    const dataUrl = await stripRef.current?.toDataUrl();
    if (dataUrl) onFinish(dataUrl, buildDuoShareUrl(sessionId));
  };

  const retake = () => {
    setGuestPhotos([]);
    setIsSent(false);
    setError(null);
  };

  const complete = guestPhotos.length >= DUO_SLOTS;

  return (
    <div className="relative min-h-screen bg-[#F0F7FF] pb-10">
      <AmbientBackground />
      <Navbar />

      <div className="relative z-10 max-w-6xl mx-auto px-4">
        <div className="mt-8 mb-4">
          <button
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors group px-4 py-2 rounded-full hover:bg-stone-100"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Buat strip sendiri</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Preview strip */}
          <div className="lg:col-span-5 order-1">
            <div className="sticky top-24 flex flex-col items-center">
              <div className="relative shadow-2xl rounded-sm overflow-hidden border-[6px] border-white w-[300px] lg:w-[320px]">
                <PhotoStrip
                  ref={stripRef}
                  photos={stripPhotos}
                  layout={DUO_LAYOUT}
                  background={style.background}
                  onDeletePhoto={() => undefined}
                  stickers={[]}
                  onUpdateSticker={() => undefined}
                  onDeleteSticker={() => undefined}
                  photoShape={style.photoShape}
                  textColor={style.textColor}
                  lock={{ head: DUO_SLOTS }}
                />
              </div>
              <div className="mt-8 flex gap-4 w-full justify-center">
                <button
                  onClick={handleDownload}
                  disabled={!complete}
                  className="px-6 py-2 rounded-full bg-blue-400 text-white font-semibold hover:bg-blue-500 transition-colors shadow-md disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
                <button
                  onClick={retake}
                  disabled={guestPhotos.length === 0}
                  className="px-6 py-2 rounded-full bg-red-100 text-red-500 font-semibold hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Retake
                </button>
              </div>
              <p className="mt-4 text-xs text-stone-400 text-center px-6">
                Kolom 1 sudah diisi oleh pembuat link. Isi kolom 2 dengan {DUO_SLOTS} fotomu.
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-7 order-2 space-y-6">
            <div>
              <h2 className="text-3xl font-serif text-stone-800 text-center lg:text-left mb-2">Isi Kolom 2</h2>
              <p className="text-stone-500 text-center lg:text-left mb-8">
                Ambil {DUO_SLOTS} foto, lalu strip gabungan langsung jadi.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <span>{error}</span>
                <button
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-red-200 font-semibold hover:bg-red-100 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" /> Coba lagi
                </button>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center gap-3 text-stone-500">
                <Loader2 className="w-5 h-5 animate-spin" /> Memuat sesi Duo...
              </div>
            ) : isSaving ? (
              <div className="flex items-center gap-3 text-stone-500">
                <Loader2 className="w-5 h-5 animate-spin" /> Mengirim foto ke kolom 2...
              </div>
            ) : (
              <>
                {isSent && (
                  <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-2xl px-4 py-3">
                    Foto terkirim ke kolom 2. Pembuat link bisa mengunduh strip lengkap.
                  </div>
                )}

                {showCamera && !complete ? (
                  <div className="relative bg-black rounded-[2.5rem] overflow-hidden shadow-2xl mx-auto lg:mx-0 w-fit ring-8 ring-white/50">
                    <div className="absolute top-0 left-0 right-0 p-6 z-20 flex justify-between items-start pointer-events-none">
                      <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white text-sm font-medium pointer-events-auto">
                        <span className="relative flex h-2.5 w-2.5 mr-1">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                        </span>
                        Live Camera
                      </div>
                      <button
                        onClick={() => setShowCamera(false)}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white hover:bg-white hover:text-black transition-all pointer-events-auto"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <CameraComponent onCapture={handleCapture} layout={DUO_LAYOUT} />
                  </div>
                ) : (
                  <div className="text-center lg:text-left">
                    <button
                      onClick={() => setShowCamera(true)}
                      disabled={complete}
                      className="inline-flex items-center gap-3 bg-stone-800 hover:bg-black text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all hover:scale-105 active:scale-95 disabled:bg-stone-300 disabled:cursor-not-allowed"
                    >
                      <Camera className="w-5 h-5" />
                      {complete ? 'Kolom 2 lengkap' : `Ambil Foto (${guestPhotos.length}/${DUO_SLOTS})`}
                    </button>
                  </div>
                )}

                {!showCamera && !complete && (
                  <div className="text-center lg:text-left">
                    <p className="text-sm text-stone-500 mb-2">Atau unggah foto yang sudah ada</p>
                    <label className="inline-flex items-center gap-3 bg-white text-stone-700 border border-stone-200 hover:bg-stone-50 px-6 py-3 rounded-full font-medium shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer">
                      <ImageIcon className="w-5 h-5" />
                      <span>Upload Photo</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                    </label>
                  </div>
                )}

                {complete && (
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      onClick={handleViewResult}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-500 text-white font-semibold shadow-lg hover:bg-blue-600 transition-colors"
                    >
                      <Sparkles className="w-4 h-4" /> Lihat hasil strip
                    </button>
                    <button
                      onClick={retake}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-stone-800"
                    >
                      <RefreshCw className="w-4 h-4" /> Ganti foto kolom 2
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DuoJoin;
