import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Upload, Sticker, Download, X, ImageIcon, ArrowLeft, Share2, Copy, Check, Users, Loader2, Link2, Sparkles } from 'lucide-react';
import CameraComponent from './Camera';
import PhotoStrip, { StickerObject, PhotoStripHandle, PhotoShape } from './PhotoStrip';
import LandingPage from './LandingPage';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import About from './About';
import PrivacyPolicy from './PrivacyPolicy';
import Contact from './Contact';
import Support from './Support';
import ChooseLayout from './ChooseLayout';
import { DUO_LAYOUT, loadLayout, type LayoutConfig } from '../lib/layouts';
import { canonicalizeLegacyUrl, navigate, useRoute } from '../lib/router';
import DuoJoin from './DuoJoin';
import StripResult from './StripResult';
import { saveStrip } from '../lib/stripGallery';
import { supabase } from '../lib/supabaseClient';
import {
  DUO_SLOTS,
  buildDuoShareUrl,
  createDuoSession,
  fetchDuoGuestColumn,
  subscribeDuoSession,
  updateDuoColumn,
  updateDuoStickers,
  updateDuoStyle,
} from '../lib/duoSession';

interface Photo {
  id: string;
  dataUrl: string;
  timestamp: number;
  filter: string;
  isMirrored?: boolean;
}

// Foto dari sesi Duo sudah diflatten (filter & mirror ikut ke piksel).
const toStoredPhoto = (dataUrl: string, prefix: string, index: number): Photo => ({
  id: `${prefix}-${index}`,
  dataUrl,
  timestamp: 0,
  filter: 'none',
  isMirrored: false,
});

const BoothContent: React.FC<{
  layout: LayoutConfig;
  onFinish: (dataUrl: string, shareUrl?: string) => void | Promise<void>;
}> = ({ layout, onFinish }) => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [showCamera, setShowCamera] = useState(false);
  const [background, setBackground] = useState<string>('#a59983ff');
  const [textColor, setTextColor] = useState<string>('#ffffff'); // Default white
  const [photoShape, setPhotoShape] = useState<PhotoShape>('rect');
  const [activeStickers, setActiveStickers] = useState<StickerObject[]>([]);
  // State untuk menyimpan stiker dan paper dari Supabase
  const [fetchedStickers, setFetchedStickers] = useState<{ name: string, url: string }[]>([]);
  const [fetchedPapers, setFetchedPapers] = useState<{ name: string, url: string }[]>([]);
  const stripRef = useRef<PhotoStripHandle>(null);

  // --- DUO SPLIT (2 kolom x 4 pose) ---
  const isDuo = layout.type === 'duo-4';
  const slotCount = isDuo ? DUO_SLOTS : layout.photoCount;
  const [partnerPhotos, setPartnerPhotos] = useState<Photo[]>([]);
  const [duoSessionId, setDuoSessionId] = useState<string | null>(null);
  const [duoShareUrl, setDuoShareUrl] = useState('');
  const [duoBusy, setDuoBusy] = useState(false);
  const [duoCopied, setDuoCopied] = useState(false);
  const [duoError, setDuoError] = useState<string | null>(null);
  const [duoLive, setDuoLive] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const duoReady = isDuo && partnerPhotos.length >= DUO_SLOTS;
  // Kolom 1 = host (0-3), kolom 2 = partner (4-7); slot kosong tetap undefined.
  const stripPhotos = isDuo
    ? Array.from({ length: layout.photoCount }, (_, index) =>
        index < DUO_SLOTS ? photos[index] : partnerPhotos[index - DUO_SLOTS])
    : photos;

  // --- SUPABASE: Fetch Stickers & Papers ---
  useEffect(() => {
    const fetchAssets = async () => {
      try {
        // Fetch Stickers
        const { data: stickersData, error: stickersError } = await supabase
          .from('stickers')
          .select('*')
          .order('name', { ascending: true });

        if (stickersError) {
          console.error('Sticker fetch error:', stickersError.message);
        } else if (stickersData) {
          setFetchedStickers(
            (stickersData as unknown as { name: string; url: string }[]).map((s) => ({ name: s.name, url: s.url })),
          );
        }

        // Fetch Papers
        const { data: papersData, error: papersError } = await supabase
          .from('paper')
          .select('*')
          .order('name', { ascending: true });

        if (papersError) {
          console.error('Paper fetch error:', papersError.message);
        } else if (papersData) {
          setFetchedPapers(
            (papersData as unknown as { name: string; url: string }[]).map((p) => ({ name: p.name, url: p.url })),
          );
        }
      } catch (err) {
        console.error('Asset fetch failed:', err);
      }
    };

    fetchAssets();
  }, []);

  const colors = [
    { name: 'pink', value: '#a59983ff' }, { name: 'Navy Blue', value: '#1E3E62' },
    { name: 'Blueberry', value: '#52A5CE' }, { name: 'FORREST', value: '#2B2B23' },
    { name: 'olive green', value: '#AFAB23' }, { name: 'Dry earth', value: '#876029' },
    { name: 'BLOOD orangge', value: '#EF6F4C' },
  ];

  const handlePhotoCapture = (photoDataUrl: string, filter: string, isMirrored: boolean = true) => {
    if (photos.length < slotCount) {
      const newPhoto = {
        id: Date.now().toString(),
        dataUrl: photoDataUrl,
        timestamp: Date.now(),
        filter,
        isMirrored
      };
      setPhotos(prev => [...prev, newPhoto]);
    }
    if (photos.length === slotCount - 1) setShowCamera(false);
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos(prevPhotos => prevPhotos.filter(photo => photo.id !== id));
  };

  const resetPhotos = () => {
    setPhotos([]);
    setActiveStickers([]);
    setPartnerPhotos([]);
    setDuoSessionId(null);
    setDuoShareUrl('');
    setDuoCopied(false);
    setDuoError(null);
  };

  const toggleCamera = () => {
    if (photos.length < slotCount) setShowCamera(!showCamera);
  };

  const handleDownload = () => {
    if (stripRef.current) {
      stripRef.current.download();
    }
  };

  const handleViewResult = async () => {
    const dataUrl = await stripRef.current?.toDataUrl();
    if (dataUrl) onFinish(dataUrl, duoShareUrl || undefined);
  };

  const handleBackgroundImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') setBackground(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && photos.length < slotCount) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          handlePhotoCapture(e.target.result, 'none', false);
        }
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  };

  const addSticker = (stickerUrl: string) => {
    const newSticker: StickerObject = {
      id: `sticker_${Date.now()}`,
      src: stickerUrl,
      x: 100,
      y: 100,
      scale: 1,
      rotation: 0,
    };
    setActiveStickers(prev => [...prev, newSticker]);
  };

  const updateSticker = (id: string, newProps: Partial<StickerObject>) => {
    setActiveStickers(prev =>
      prev.map(s => (s.id === id ? { ...s, ...newProps } : s))
    );
  };

  const deleteSticker = (id: string) => {
    setActiveStickers(prev => prev.filter(s => s.id !== id));
  };

  // --- DUO SPLIT: buat link, sinkron gaya, tunggu kolom partner ---
  const handleCreateShareLink = async () => {
    setDuoBusy(true);
    setDuoError(null);
    try {
      const id = await createDuoSession(
        photos.map((photo) => ({ dataUrl: photo.dataUrl, filter: photo.filter, isMirrored: photo.isMirrored })),
        { background, textColor, photoShape },
        activeStickers,
      );
      setDuoSessionId(id);
      setDuoShareUrl(buildDuoShareUrl(id));
    } catch (err) {
      setDuoError(err instanceof Error ? err.message : 'Gagal membuat link Duo.');
    } finally {
      setDuoBusy(false);
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(duoShareUrl);
      setDuoCopied(true);
      setTimeout(() => setDuoCopied(false), 2000);
    } catch {
      setDuoError('Browser memblokir clipboard. Salin link secara manual.');
    }
  };

  // Perubahan background / warna teks / bentuk foto ikut tersimpan ke sesi.
  useEffect(() => {
    if (!duoSessionId) return;
    updateDuoStyle(duoSessionId, { background, textColor, photoShape }).catch((err) => {
      console.error('Duo style sync failed:', err);
    });
  }, [duoSessionId, background, textColor, photoShape]);

  // Hanya kolom partner yang dipasang; perubahan gaya/stiker milik host sendiri tidak perlu dipantulkan.
  const applyGuestPhotos = useCallback((urls: string[]) => {
    setPartnerPhotos((prev) => {
      if (prev.length === urls.length && prev.every((photo, index) => photo.dataUrl === urls[index])) {
        return prev;
      }
      return urls.map((url, index) => toStoredPhoto(url, 'partner', index));
    });
  }, []);

  // Realtime dua arah: begitu partner menyimpan 4 fotonya, kolom 2 terisi tanpa menunggu polling.
  useEffect(() => {
    setDuoLive('connecting');
    if (!duoSessionId) return;
    const unsubscribe = subscribeDuoSession(duoSessionId, (patch) => {
      if (patch.guestPhotos) applyGuestPhotos(patch.guestPhotos);
    }, (status) => {
      if (status === 'SUBSCRIBED') setDuoLive('live');
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setDuoLive('offline');
      else setDuoLive('connecting');
    });
    return unsubscribe;
  }, [duoSessionId, applyGuestPhotos]);

  // Tarik sekali saat link dibuat, lalu jaring pengaman polling hanya bila realtime putus.
  useEffect(() => {
    if (!duoSessionId) return;
    let cancelled = false;
    const sync = async () => {
      try {
        const guestPhotos = await fetchDuoGuestColumn(duoSessionId);
        if (!cancelled) applyGuestPhotos(guestPhotos);
      } catch (err) {
        console.error('Duo session sync failed:', err);
      }
    };
    void sync();
    if (duoLive !== 'offline') {
      return () => {
        cancelled = true;
      };
    }
    const interval = setInterval(sync, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [duoSessionId, duoLive, applyGuestPhotos]);

  // Foto kolom 1 yang diubah setelah link dibuat ikut diperbarui di server.
  useEffect(() => {
    if (!duoSessionId || photos.length !== DUO_SLOTS) return;
    const timeout = setTimeout(() => {
      updateDuoColumn(
        duoSessionId,
        'host',
        photos.map((photo) => ({ dataUrl: photo.dataUrl, filter: photo.filter, isMirrored: photo.isMirrored })),
      ).catch((err) => console.error('Duo host sync failed:', err));
    }, 800);
    return () => clearTimeout(timeout);
  }, [duoSessionId, photos]);

  // Stiker yang ditambah/digeser/dihapus host ikut tersimpan supaya penerima link melihatnya.
  useEffect(() => {
    if (!duoSessionId) return;
    const timeout = setTimeout(() => {
      updateDuoStickers(duoSessionId, activeStickers).catch((err) =>
        console.error('Duo sticker sync failed:', err),
      );
    }, 800);
    return () => clearTimeout(timeout);
  }, [duoSessionId, activeStickers]);

  return (
    <div className="relative min-h-screen bg-[#F0F7FF] pb-10">
      <AmbientBackground />
      <Navbar />

      <div className="relative z-10 max-w-6xl mx-auto px-4">

        <div className="mt-8 mb-4">
          <button
            onClick={() => navigate('layout-selection')}
            className="inline-flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors group px-4 py-2 rounded-full hover:bg-stone-100"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to Layouts</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

          {/* Left Column: Preview */}
          <div className="lg:col-span-5 order-1 lg:order-1">
            <div className="sticky top-24 flex flex-col items-center">
              <div className={`relative transform transition-all duration-300 hover:scale-[1.02] shadow-2xl rounded-sm overflow-hidden border-[6px] border-white ${layout.type.startsWith('grid') || isDuo ? 'w-[300px] lg:w-[320px]' : 'w-[160px] lg:w-[200px]'}`}>
                <PhotoStrip
                  ref={stripRef}
                  photos={stripPhotos}
                  layout={layout}
                  background={background}
                  onDeletePhoto={handleDeletePhoto}
                  stickers={activeStickers}
                  onUpdateSticker={updateSticker}
                  onDeleteSticker={deleteSticker}
                  photoShape={photoShape}
                  textColor={textColor}
                  lock={isDuo ? { tail: DUO_SLOTS } : undefined}
                />
              </div>
              <div className="mt-8 flex gap-4 w-full justify-center">
                <button
                  onClick={handleDownload}
                  disabled={photos.length < slotCount || (isDuo && !duoReady)}
                  className="px-6 py-2 rounded-full bg-blue-400 text-white font-semibold hover:bg-blue-500 transition-colors shadow-md disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Download className="w-4 h-4" /> Download
                </button>
                <button onClick={resetPhotos} className="px-6 py-2 rounded-full bg-red-100 text-red-500 font-semibold hover:bg-red-200 transition-colors">
                  Retake
                </button>
              </div>
              <button
                onClick={handleViewResult}
                disabled={photos.length < slotCount || (isDuo && !duoReady)}
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-900 disabled:text-stone-300 disabled:cursor-not-allowed transition-colors"
              >
                <Sparkles className="w-4 h-4" /> Lihat hasil strip
              </button>
            </div>
          </div>

          {/* Right Column: Controls */}
          <div className="lg:col-span-7 order-2 lg:order-2 space-y-8">

            <h2 className="text-3xl font-serif text-stone-800 text-center lg:text-left mb-8">Customize Your Photo</h2>

            {/* Camera/Upload Section */}
            <div>
              {showCamera && photos.length < slotCount ? (
                <div className="relative bg-black rounded-[2.5rem] overflow-hidden shadow-2xl mx-auto lg:mx-0 w-fit ring-8 ring-white/50">
                  <div className="absolute top-0 left-0 right-0 p-6 z-20 flex justify-between items-start pointer-events-none">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white text-sm font-medium pointer-events-auto">
                      <span className="relative flex h-2.5 w-2.5 mr-1">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                      </span>
                      Live Camera
                    </div>
                    <button onClick={() => setShowCamera(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-md border border-white/10 text-white hover:bg-white hover:text-black transition-all pointer-events-auto">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <CameraComponent onCapture={handlePhotoCapture} layout={layout} />
                </div>
              ) : (
                <div className="text-center lg:text-left mb-8">
                  <button
                    onClick={toggleCamera}
                    disabled={photos.length >= slotCount}
                    className="inline-flex items-center gap-3 bg-stone-800 hover:bg-black text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all hover:scale-105 active:scale-95 disabled:bg-stone-300 disabled:cursor-not-allowed"
                  >
                    <Camera className="w-5 h-5" />
                    {photos.length >= slotCount ? 'Photo Strip Ready' : `Take Photos (${photos.length}/${slotCount})`}
                  </button>
                  <p className="mt-3 text-stone-500 text-sm pl-2">Click to start the camera sequence</p>
                </div>
              )}
            </div>

            {!showCamera && photos.length < slotCount && (
              <div className="text-center lg:text-left mb-8 -mt-6">
                <p className="text-sm text-stone-600 mb-2">Or upload existing photos</p>
                <label className="inline-flex items-center gap-3 bg-white text-stone-700 border border-stone-200 hover:bg-stone-50 px-6 py-3 rounded-full font-medium shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer">
                  <ImageIcon className="w-5 h-5" />
                  <span>Upload Photo</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </label>
              </div>
            )}

            {/* Duo Split: share link untuk kolom 2 */}
            {isDuo && (
              <div className="bg-white/70 border border-blue-100 rounded-3xl p-6 space-y-4">
                <h3 className="text-lg font-semibold text-stone-800 flex flex-wrap items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" /> Duo Split
                  {duoShareUrl && (
                    <span
                      className={`ml-auto inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${
                        duoLive === 'live'
                          ? 'bg-green-50 border-green-200 text-green-700'
                          : duoLive === 'offline'
                            ? 'bg-amber-50 border-amber-200 text-amber-700'
                            : 'bg-white border-stone-200 text-stone-500'
                      }`}
                    >
                      <span
                        className={`inline-flex rounded-full h-2 w-2 ${
                          duoLive === 'live' ? 'bg-green-500' : duoLive === 'offline' ? 'bg-amber-500' : 'bg-stone-400'
                        }`}
                      />
                      {duoLive === 'live' ? 'Live' : duoLive === 'offline' ? 'Realtime terputus' : 'Menyambung...'}
                    </span>
                  )}
                </h3>
                <p className="text-sm text-stone-600">
                  Kolom 1 = fotomu. Bagikan link di bawah supaya orang lain mengisi kolom 2 dengan {DUO_SLOTS} fotonya.
                </p>

                {!duoShareUrl ? (
                  <button
                    onClick={handleCreateShareLink}
                    disabled={photos.length < DUO_SLOTS || duoBusy}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-500 text-white font-semibold hover:bg-blue-600 transition-colors disabled:bg-stone-300 disabled:cursor-not-allowed"
                  >
                    {duoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                    {photos.length < DUO_SLOTS
                      ? `Isi ${DUO_SLOTS - photos.length} foto lagi untuk buat link`
                      : 'Buat Link Partner'}
                  </button>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-stone-400 shrink-0" />
                      <input
                        readOnly
                        value={duoShareUrl}
                        onFocus={(e) => e.currentTarget.select()}
                        className="flex-1 min-w-0 text-sm bg-white border border-stone-200 rounded-full px-4 py-2 text-stone-600"
                      />
                      <button
                        onClick={handleCopyShareLink}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-800 text-white text-sm font-semibold hover:bg-black transition-colors"
                      >
                        {duoCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {duoCopied ? 'Tersalin' : 'Salin'}
                      </button>
                    </div>
                    <p className={`text-sm font-medium ${duoReady ? 'text-green-600' : 'text-amber-600'}`}>
                      {duoReady
                        ? 'Kolom 2 terisi. Strip lengkap siap diunduh.'
                        : `Menunggu partner mengirim ${DUO_SLOTS} foto ke kolom 2...`}
                    </p>
                  </>
                )}

                {duoError && <p className="text-sm text-red-500">{duoError}</p>}
              </div>
            )}

            {/* Templates & Colors */}
            <div className="space-y-6">

              {/* Text Color Picker */}
              <div>
                <h3 className="text-lg font-medium text-stone-700 mb-4">Text Color:</h3>
                <div className="flex gap-4 overflow-x-visible p-2 flex-wrap">
                  {[
                    '#ffffff', '#000000', '#1E3E62', '#EF6F4C',
                    '#AFAB23', '#876029', '#2B2B23', '#FFD700'
                  ].map((color) => (
                    <button
                      key={color}
                      onClick={() => setTextColor(color)}
                      className={`w-10 h-10 rounded-full shadow-sm border border-stone-200 transition-all hover:scale-110 flex items-center justify-center
                        ${textColor === color ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : ''}
                      `}
                      style={{ backgroundColor: color }}
                      title={color}
                    >
                      {textColor === color && (
                        <span className={`block w-2 h-2 rounded-full ${['#ffffff', '#FFD700'].includes(color) ? 'bg-black/20' : 'bg-white/40'}`}></span>
                      )}
                    </button>
                  ))}
                  <div className="w-10 h-10 rounded-full shadow-sm border border-stone-200 bg-white hover:bg-stone-50 transition-colors relative cursor-pointer flex items-center justify-center group">
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="text-xl font-light text-stone-400 group-hover:text-blue-500 transition-colors">+</span>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {/* Photo Shapes */}
                <div>
                  <h3 className="text-lg font-medium text-stone-700 mb-4">Photo Shape:</h3>
                  <div className="flex flex-wrap gap-4">
                    {[
                      { id: 'rect', label: 'Square', iconClass: 'rounded-none' },
                      { id: 'rounded', label: 'Rounded', iconClass: 'rounded-lg' },
                      { id: 'circle', label: 'Circle', iconClass: 'rounded-full' },
                      { id: 'heart', label: 'Love', icon: '♥' }
                    ].map((shape) => (
                      <button
                        key={shape.id}
                        onClick={() => setPhotoShape(shape.id as PhotoShape)}
                        className={`
                        w-16 h-16 flex items-center justify-center border-2 transition-all rounded-xl
                        ${photoShape === shape.id
                            ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md ring-2 ring-blue-200'
                            : 'border-stone-200 bg-white text-stone-400 hover:border-stone-300 hover:bg-stone-50'
                          }
                      `}
                        title={shape.label}
                      >
                        {shape.id === 'heart' ? (
                          <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 opacity-20">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                          </svg>
                        ) : (
                          <div className={`w-8 h-8 bg-current opacity-20 ${shape.iconClass}`}></div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Templates */}
                <div>
                  <h3 className="text-lg font-medium text-stone-700 mb-4">Templates & Colors:</h3>
                  <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
                    <label className="w-full aspect-square rounded-full border-2 border-dashed border-stone-300 flex items-center justify-center text-stone-400 hover:text-blue-500 hover:border-blue-500 cursor-pointer transition-colors bg-white">
                      <Upload className="w-5 h-5" />
                      <input type="file" className="hidden" accept="image/*" onChange={handleBackgroundImage} />
                    </label>
                    {colors.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setBackground(color.value)}
                        className={`w-full aspect-square rounded-full shadow-sm transition-transform hover:scale-110 ${background === color.value ? 'ring-2 ring-offset-2 ring-stone-800 scale-110' : ''}`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                    {fetchedPapers.map((paper) => (
                      <button
                        key={paper.url}
                        onClick={() => setBackground(paper.url)}
                        className={`w-full aspect-square rounded-full shadow-sm transition-transform hover:scale-110 bg-cover bg-center ${background === paper.url ? 'ring-2 ring-offset-2 ring-stone-800 scale-110' : ''}`}
                        style={{ backgroundImage: `url(${paper.url})` }}
                        title={paper.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Stickers (Supabase) */}
                <div className="bg-white/50 rounded-3xl p-6 border border-white/60">
                  <h3 className="text-lg font-medium text-stone-700 mb-4 flex items-center gap-2">
                    <Sticker className="w-5 h-5" /> Add Stickers
                  </h3>
                  <div className="grid grid-cols-6 sm:grid-cols-8 gap-3 max-h-60 overflow-y-auto custom-scrollbar p-1">
                    {fetchedStickers.length === 0 ? (
                      <p className="col-span-full text-center text-stone-500 text-sm">Loading stickers...</p>
                    ) : (
                      fetchedStickers.map(sticker => (
                        <button key={sticker.name} onClick={() => addSticker(sticker.url)} className="bg-white p-2 rounded-xl shadow-sm border border-stone-100 hover:border-blue-300 hover:shadow-md transition-all hover:-translate-y-1">
                          <img src={sticker.url} alt={sticker.name} className="w-full h-full object-contain pointer-events-none" />
                        </button>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PhotoBooth: React.FC = () => {
  const route = useRoute();
  const [selectedLayout, setSelectedLayout] = useState<LayoutConfig | null>(null);
  const [isResolvingLayout, setIsResolvingLayout] = useState(false);

  // Link Duo lama (?duo=<id>) ditulis ulang ke /duo/<id> tanpa menambah riwayat.
  useEffect(() => {
    canonicalizeLegacyUrl();
  }, []);

  // /booth/:layoutId yang dibuka langsung (refresh / share) perlu memuat layout-nya dulu.
  useEffect(() => {
    if (route.page !== 'booth') return;
    if (!route.layoutId) {
      navigate('layout-selection', {}, { replace: true });
      return;
    }
    if (selectedLayout?.id === route.layoutId) return;

    let cancelled = false;
    setIsResolvingLayout(true);
    loadLayout(route.layoutId)
      .then((layout) => {
        if (cancelled) return;
        if (layout) setSelectedLayout(layout);
        else navigate('layout-selection', {}, { replace: true });
      })
      .finally(() => {
        if (!cancelled) setIsResolvingLayout(false);
      });
    return () => {
      cancelled = true;
    };
  }, [route.page, route.layoutId, selectedLayout?.id]);

  const handleFinish = async (dataUrl: string, shareUrl?: string) => {
    // Halaman tamu Duo tidak pernah memilih layout, jadi pakai DUO_LAYOUT sebagai fallback.
    const layout = route.page === 'duo' ? DUO_LAYOUT : selectedLayout ?? DUO_LAYOUT;
    const saved = await saveStrip({
      dataUrl,
      layoutTitle: layout.title,
      layoutType: layout.type,
      aspectRatio: layout.aspectRatio,
      photoCount: layout.photoCount,
      shareUrl,
    });
    // Halaman hasil menggantikan booth di riwayat supaya tombol back tidak kembali ke booth kosong.
    navigate('result', { stripId: saved.id }, { replace: true });
  };

  if (route.page === 'duo' && route.duoSessionId) {
    return <DuoJoin sessionId={route.duoSessionId} onFinish={handleFinish} />;
  }

  if (route.page === 'result') return <StripResult stripId={route.stripId} />;

  if (route.page === 'layout-selection') {
    return (
      <ChooseLayout
        onSelect={(layout) => {
          setSelectedLayout(layout);
          navigate('booth', { layoutId: layout.id });
        }}
      />
    );
  }

  if (route.page === 'booth') {
    if (!selectedLayout || isResolvingLayout) {
      return (
        <div className="relative min-h-screen bg-[#F0F7FF] pb-10">
          <AmbientBackground />
          <Navbar />
          <div className="flex items-center justify-center gap-3 text-stone-600 py-24">
            <Loader2 className="w-5 h-5 animate-spin" /> Memuat layout...
          </div>
        </div>
      );
    }
    return <BoothContent layout={selectedLayout} onFinish={handleFinish} />;
  }

  if (route.page === 'about') return <About />;
  if (route.page === 'privacy') return <PrivacyPolicy />;
  if (route.page === 'contact') return <Contact />;
  if (route.page === 'support') return <Support />;

  return <LandingPage />;
};

export default PhotoBooth;
