export const workshop = [2476, 2491, 2495, 2501, 2504, 2506].map(
  (id) => '/showcase/IMG_' + id + '.webp',
);
export const heroPhoto = '/showcase/fabrication.webp';
export function homePhotos(data) {
  return {
    ...data,
    image:
      data.seedVersion &&
      data.image === '/api/public/media/20000000-0000-4000-8000-000000000001'
        ? heroPhoto
        : data.image,
    gallery: data.gallery ?? workshop,
  };
}
export function photoStyle({ x = 50, y = 50, fit = 'cover' } = {}) {
  return { objectPosition: x + '% ' + y + '%', objectFit: fit };
}
export function reorder(list, from, to) {
  if (
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length ||
    from === to
  )
    return list;
  const copy = [...list];
  copy.splice(to, 0, copy.splice(from, 1)[0]);
  return copy;
}
