import { divisions } from '@/config/divisions';
import { imageMeta } from '@/lib/images';

/** Keep every division in the scroll tour, including those awaiting project photos. */
export const heroDivisions = divisions.flatMap((division) => {
  const ownPhoto = imageMeta(division.slug);
  const photo = ownPhoto ?? imageMeta('hero-backdrop');
  if (!photo) return [];
  return [{
    division,
    photo,
    // The existing skyline illustrates coverage; it is not installation photography.
    alt: ownPhoto ? division.image.alt : 'Waterfront skyline illustrating the area served by TKG Ventures.',
  }];
});
