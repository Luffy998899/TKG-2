import sharp from 'sharp';
import { saveUpload } from '@/lib/store';

export async function savePhoto(file: File, field: string) {
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose a photo under 8 MB.');
  const bytes = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 }).rotate().resize({ width: 2000, height: 1600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 88 }).toBuffer();
  return saveUpload(new File([new Uint8Array(bytes)], 'photo.jpg', { type: 'image/jpeg' }), field);
}
