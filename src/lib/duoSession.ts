import { supabase } from './supabaseClient';
import { pathFor } from './router';
import type { PhotoShape, StickerObject } from '../components/PhotoStrip';

// Jumlah foto per kolom pada layout Duo Split (2 kolom x 4 pose).
export const DUO_SLOTS = 4;

const TABLE = 'duo_sessions';
const MAX_SIDE = 900;
const JPEG_QUALITY = 0.78;

export interface DuoStyle {
  background: string;
  textColor: string;
  photoShape: PhotoShape;
}

export interface DuoPhotoInput {
  dataUrl: string;
  filter?: string;
  isMirrored?: boolean;
}

export interface DuoSession {
  hostPhotos: string[];
  guestPhotos: string[];
  style: DuoStyle;
  stickers: StickerObject[];
}

const DEFAULT_STYLE: DuoStyle = {
  background: '#a59983ff',
  textColor: '#ffffff',
  photoShape: 'rect',
};

const isPhotoShape = (value: unknown): value is PhotoShape =>
  value === 'rect' || value === 'rounded' || value === 'circle' || value === 'heart';

const readPhotos = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((photo): photo is string => typeof photo === 'string') : [];

const readString = (value: unknown, fallback: string): string =>
  typeof value === 'string' && value.length > 0 ? value : fallback;

const isSticker = (value: unknown): value is StickerObject => {
  if (!value || typeof value !== 'object') return false;
  const sticker = value as Record<string, unknown>;
  return (
    typeof sticker.id === 'string' &&
    typeof sticker.src === 'string' &&
    typeof sticker.x === 'number' &&
    typeof sticker.y === 'number' &&
    typeof sticker.scale === 'number' &&
    typeof sticker.rotation === 'number'
  );
};

const readStickers = (value: unknown): StickerObject[] =>
  Array.isArray(value)
    ? value.filter(isSticker).map(({ id, src, x, y, scale, rotation }) => ({ id, src, x, y, scale, rotation }))
    : [];

/** Perubahan parsial dari realtime; kolom yang tidak ikut dikirim dibiarkan apa adanya. */
export type DuoSessionPatch = Partial<DuoSession>;

const toSession = (row: Record<string, unknown>): DuoSession => ({
  hostPhotos: readPhotos(row.host_photos),
  guestPhotos: readPhotos(row.guest_photos),
  style: {
    background: readString(row.background, DEFAULT_STYLE.background),
    textColor: readString(row.text_color, DEFAULT_STYLE.textColor),
    photoShape: isPhotoShape(row.photo_shape) ? row.photo_shape : DEFAULT_STYLE.photoShape,
  },
  stickers: readStickers(row.stickers),
});

const toSessionPatch = (row: Record<string, unknown>): DuoSessionPatch => {
  const patch: DuoSessionPatch = {};
  if ('host_photos' in row) patch.hostPhotos = readPhotos(row.host_photos);
  if ('guest_photos' in row) patch.guestPhotos = readPhotos(row.guest_photos);
  if ('stickers' in row) patch.stickers = readStickers(row.stickers);
  if ('background' in row || 'text_color' in row || 'photo_shape' in row) {
    patch.style = {
      background: readString(row.background, DEFAULT_STYLE.background),
      textColor: readString(row.text_color, DEFAULT_STYLE.textColor),
      photoShape: isPhotoShape(row.photo_shape) ? row.photo_shape : DEFAULT_STYLE.photoShape,
    };
  }
  return patch;
};

const styleColumns = (style: DuoStyle) => ({
  background: style.background,
  text_color: style.textColor,
  photo_shape: style.photoShape,
});

/**
 * Kecilkan foto sebelum dikirim ke Supabase supaya payload link tetap ringan.
 * Filter & mirror di-bake ke piksel supaya penerima link melihat gambar yang sama
 * tanpa perlu tahu setelan kamera pengirim.
 */
export const compressPhotoDataUrl = async (photo: DuoPhotoInput): Promise<string> => {
  const img = new Image();
  // Executor form dibutuhkan karena lib TS di bawah ES2024 (tanpa Promise.withResolvers).
  const loaded = new Promise<boolean>((resolve) => {
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
  });
  img.src = photo.dataUrl;

  if (!(await loaded)) return photo.dataUrl;

  const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return photo.dataUrl;

  ctx.filter = photo.filter && photo.filter !== 'none' ? photo.filter : 'none';
  if (photo.isMirrored !== false) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
};

export const createDuoSession = async (
  hostPhotos: DuoPhotoInput[],
  style: DuoStyle,
  stickers: StickerObject[] = [],
): Promise<string> => {
  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      host_photos: await Promise.all(hostPhotos.map(compressPhotoDataUrl)),
      ...styleColumns(style),
      stickers,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? 'Gagal membuat sesi Duo.');
  }
  const created: unknown = data;
  if (typeof created === 'object' && created !== null && 'id' in created && typeof created.id === 'string') {
    return created.id;
  }
  throw new Error('Supabase tidak mengembalikan id sesi Duo.');
};

export const updateDuoColumn = async (
  sessionId: string,
  column: 'host' | 'guest',
  photos: DuoPhotoInput[],
): Promise<void> => {
  const patch: Record<string, unknown> = {
    [column === 'host' ? 'host_photos' : 'guest_photos']: await Promise.all(photos.map(compressPhotoDataUrl)),
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from(TABLE).update(patch).eq('id', sessionId);
  if (error) throw new Error(error.message);
};

export const updateDuoStyle = async (sessionId: string, style: DuoStyle): Promise<void> => {
  const { error } = await supabase
    .from(TABLE)
    .update({ ...styleColumns(style), updated_at: new Date().toISOString() })
    .eq('id', sessionId);
  if (error) throw new Error(error.message);
};

export const updateDuoStickers = async (sessionId: string, stickers: StickerObject[]): Promise<void> => {
  const { error } = await supabase
    .from(TABLE)
    .update({ stickers, updated_at: new Date().toISOString() })
    .eq('id', sessionId);
  if (error) throw new Error(error.message);
};

/**
 * Realtime UPDATE untuk satu sesi. Callback menerima patch kolom yang berubah,
 * jadi penerima link melihat background/stiker baru tanpa menekan refresh.
 * Mengembalikan fungsi berhenti berlangganan.
 */
export const subscribeDuoSession = (
  sessionId: string,
  onChange: (patch: DuoSessionPatch) => void,
  onStatus?: (status: string) => void,
): (() => void) => {
  const channel = supabase
    .channel(`duo-session-${sessionId}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: TABLE, filter: `id=eq.${sessionId}` },
      (payload) => {
        const row = payload.new as Record<string, unknown> | null;
        if (row && typeof row === 'object') onChange(toSessionPatch(row));
      },
    )
    .subscribe((status) => onStatus?.(status));

  return () => {
    void supabase.removeChannel(channel);
  };
};

export const fetchDuoSession = async (sessionId: string): Promise<DuoSession | null> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('host_photos, guest_photos, background, text_color, photo_shape, stickers')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toSession(data as Record<string, unknown>) : null;
};

/**
 * Data yang dilihat penerima link: kolom host, gaya, dan stiker — tanpa kolom guest,
 * supaya refresh/polling tidak mengunduh ulang 4 foto milik penerima sendiri.
 */
export const fetchDuoHostView = async (sessionId: string): Promise<DuoSessionPatch | null> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('host_photos, background, text_color, photo_shape, stickers')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toSessionPatch(data as Record<string, unknown>) : null;
};

/** Polling host hanya butuh kolom partner (bukan 4 foto host yang sudah dimiliki). */
export const fetchDuoGuestColumn = async (sessionId: string): Promise<string[]> => {
  const { data, error } = await supabase
    .from(TABLE)
    .select('guest_photos')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return [];
  return readPhotos((data as Record<string, unknown>).guest_photos);
};

export const buildDuoShareUrl = (sessionId: string): string =>
  new URL(pathFor('duo', { duoSessionId: sessionId }), window.location.origin).toString();
