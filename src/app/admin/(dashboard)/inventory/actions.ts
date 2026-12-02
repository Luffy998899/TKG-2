'use server';

import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin-auth';
import { vehicleSchema, type Vehicle } from '@/lib/quotations';
import { changeRecords, removeUpload } from '@/lib/store';
import { savePhoto } from '@/lib/save-photo';

export async function saveVehicle(form: FormData) {
  requireAdmin();
  let photo: string | undefined;
  let saved = false;
  try {
    const input = vehicleSchema.parse({ ...Object.fromEntries(form), id: form.get('id') || undefined });
    const file = form.get('photo');
    if (file instanceof File && file.size) photo = (await savePhoto(file, 'vehicle')).storedName;
    await changeRecords<Vehicle[], void>('vehicles.json', [], (all) => {
      const old = all.find((vehicle) => vehicle.id === input.id);
      if (input.id && !old) throw new Error('Vehicle not found.');
      const id = old?.id ?? randomUUID();
      const record: Vehicle = { ...input, id, photo: photo ?? old?.photo, image: photo ? { src: `/api/vehicles/${id}/photo?v=${photo}`, alt: input.title } : old?.image };
      return { value: [record, ...all.filter((vehicle) => vehicle.id !== id)], result: undefined };
    });
    saved = true;
    revalidatePath('/services/automotive'); revalidatePath('/admin/inventory');
  } catch {
    if (photo && !saved) await removeUpload(photo);
    redirect('/admin/inventory?error=1');
  }
  redirect('/admin/inventory?saved=1');
}
