import { redirect } from 'next/navigation';
import Image from 'next/image';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { changeRecords, readRecords, removeUpload } from '@/lib/store';
import { savePhoto } from '@/lib/save-photo';

async function uploadPhoto(form: FormData) {
  'use server';
  requireAdmin();
  let photo: string | undefined;
  let saved = false;
  try {
    if (form.get('permission') !== 'on') throw new Error('Confirm permission.');
    const file = form.get('photo');
    if (!(file instanceof File) || !file.size) throw new Error('Choose a photo.');
    photo = (await savePhoto(file, 'lighting-installation')).storedName;
    await changeRecords<{ photo?: string }, void>('lighting-media.json', {}, () => ({ value: { photo }, result: undefined }));
    saved = true;
    revalidatePath('/'); revalidatePath('/services/permanent-lighting');
  } catch { if (photo && !saved) await removeUpload(photo); redirect('/admin/lighting?error=1'); }
  redirect('/admin/lighting?saved=1');
}

export default async function LightingPhotosPage({ searchParams }: { searchParams: { error?: string; saved?: string } }) {
  requireAdmin();
  const media = await readRecords<{ photo?: string }>('lighting-media.json', {});
  return <><h1 className="display-2">Your lighting photography</h1><p className="mt-4 max-w-prose text-ink-soft">Choose a TKG installation photograph for the homepage and lighting page. Use a clear, wide photograph with space around the home.</p>
    {searchParams.saved ? <p role="status" className="mt-4">Lighting photograph updated.</p> : null}{searchParams.error ? <p role="alert" className="mt-4 text-danger">Choose a JPEG, PNG or WebP under 8 MB and confirm permission to publish.</p> : null}
    {media.photo ? <div className="mt-8"><Image src={`/api/lighting/photo?v=${media.photo}`} width={1600} height={1000} sizes="(min-width: 1024px) 70vw, 100vw" alt="Current TKG lighting installation photograph" className="max-h-96 w-full rounded-xl object-cover" /></div> : null}
    <form action={uploadPhoto} className="mt-8 max-w-2xl space-y-5"><label className="field-label block">Installation photograph<input className="field-control mt-2" type="file" name="photo" accept="image/jpeg,image/png,image/webp" required /></label><label className="flex items-start gap-3 text-caption"><input name="permission" type="checkbox" required className="mt-1 h-5 w-5" /><span>This photograph shows TKG work and we have permission to publish it.</span></label><button type="submit" className="btn btn-primary">Publish photograph</button></form>
  </>;
}
