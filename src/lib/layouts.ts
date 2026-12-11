import { supabase } from './supabaseClient';

const STORAGE = 'https://jdpwcysfkjqvnjtmkmle.supabase.co/storage/v1/object/public';

export type LayoutType = 'strip-2' | 'strip-4' | 'grid-4' | 'grid-6' | 'duo-4';

export interface LayoutConfig {
    id: string;
    type: LayoutType;
    title: string;
    description: string;
    photoCount: number;
    aspectRatio: number; // width / height
    cssClass: string; // for preview styling
    previewImage: string;
}

// Layout kolaborasi: kolom 1 diisi user pertama, kolom 2 diisi lewat share link.
export const DUO_LAYOUT: LayoutConfig = {
    id: 'duo-4',
    type: 'duo-4',
    title: 'Duo Split',
    description: 'Size 4 x 6 (2 Kolom x 4 Pose)',
    photoCount: 8,
    aspectRatio: 2 / 3, // 4x6
    cssClass: 'duo-4',
    // Thumbnail dari Supabase Storage (bucket publik LayoutType/spotlight).
    previewImage: `${STORAGE}/LayoutType/spotlight/type%20duo.png`
};

export const DEFAULT_LAYOUTS: LayoutConfig[] = [
    {
        id: 'strip-4',
        type: 'strip-4',
        title: 'The Signature',
        description: 'Size 2 x 6 Strip (4 Pose)',
        photoCount: 4,
        aspectRatio: 1 / 3, // 2x6
        cssClass: 'strip-4',
        previewImage: '/LayoutType/type 1.png'
    },
    {
        id: 'strip-2',
        type: 'strip-2',
        title: 'Portrait Mode',
        description: 'Size 6 x 2 Strip (2 Pose)',
        photoCount: 2,
        aspectRatio: 1 / 3, // 2x6
        cssClass: 'strip-2',
        previewImage: '/LayoutType/type 2.png'
    },
    {
        id: 'grid-6',
        type: 'grid-6',
        title: 'Mix & Match',
        description: 'Size 6 x 4 Strip (6 Pose)',
        photoCount: 6,
        aspectRatio: 2 / 3, // 4x6
        cssClass: 'grid-6',
        previewImage: '/LayoutType/type 3.png'
    },
    {
        id: 'grid-4',
        type: 'grid-4',
        title: 'Quad Grid',
        description: 'Size 6 x 4 Strip (4 Pose)',
        photoCount: 4,
        aspectRatio: 2 / 3, // 4x6
        cssClass: 'grid-4',
        previewImage: '/LayoutType/type 4.png'
    },
    DUO_LAYOUT,
];

interface LayoutRow {
    id: string;
    type: string;
    title: string;
    description: string;
    photo_count: number;
    aspect_ratio: number;
    css_class: string;
    preview_image_url: string;
}

/** Layout dari tabel Supabase, digabung dengan layout bawaan kode (mis. Duo Split). */
export const fetchLayouts = async (): Promise<LayoutConfig[]> => {
    try {
        const { data, error } = await supabase
            .from('layouts')
            .select('*')
            .order('display_order', { ascending: true });

        if (error) {
            console.error('Supabase fetch error:', error.message);
            return DEFAULT_LAYOUTS;
        }
        if (!data || data.length === 0) {
            console.warn('⚠️ Layouts table is empty, using bundled layouts.');
            return DEFAULT_LAYOUTS;
        }

        const merged: LayoutConfig[] = (data as unknown as LayoutRow[]).map((row) => ({
            id: row.id,
            type: row.type as LayoutType,
            title: row.title,
            description: row.description,
            photoCount: row.photo_count,
            aspectRatio: row.aspect_ratio,
            cssClass: row.css_class,
            previewImage: row.preview_image_url,
        }));
        DEFAULT_LAYOUTS.forEach((layout) => {
            if (!merged.some((item) => item.id === layout.id)) merged.push(layout);
        });
        return merged;
    } catch (err) {
        console.error('Error connecting to Supabase:', err);
        return DEFAULT_LAYOUTS;
    }
};

/** Dipakai saat URL booth dibuka langsung (/booth/:layoutId). */
export const loadLayout = async (layoutId: string): Promise<LayoutConfig | null> =>
    (await fetchLayouts()).find((layout) => layout.id === layoutId) ?? null;
