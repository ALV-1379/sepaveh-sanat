import { describe, expect, it } from 'vitest';
import { contentUrl, publicPath } from './catalog';
import { reorder, photoStyle, homePhotos } from './photos';

describe('localized paths', () => {
  it('uses Persian at the root and prefixes English', () => {
    expect(publicPath('fa-IR', 'products')).toBe('/products');
    expect(publicPath('en-US', 'products')).toBe('/en/products');
    expect(contentUrl('fa-IR', 'PAGE', 'home')).toBe(
      '/public/content/fa-IR/PAGE/home',
    );
  });
});

describe('page builder', () => {
  it('moves a section while preserving the original order in state', () => {
    const blocks = ['hero', 'products', 'cta'];
    expect(reorder(blocks, 1, 0)).toEqual(['products', 'hero', 'cta']);
    expect(blocks).toEqual(['hero', 'products', 'cta']);
  });
  it('ignores invalid drag operations', () => {
    const blocks = ['hero', 'products'];
    expect(reorder(blocks, -1, 0)).toBe(blocks);
  });
});

describe('photo placement', () => {
  it('keeps the crop with its image when moved', () => {
    const photos = [
      { src: 'a', frame: { x: 10, y: 40 } },
      { src: 'b', frame: { fit: 'contain' } },
    ];
    const moved = reorder(photos, 0, 1);
    expect(photoStyle(moved[1].frame)).toEqual({
      objectPosition: '10% 40%',
      objectFit: 'cover',
    });
    expect(photoStyle(moved[0].frame).objectFit).toBe('contain');
  });
  it('keeps a custom cover and an intentionally empty gallery', () => {
    const data = { image: '/api/public/media/custom', gallery: [] };
    expect(homePhotos(data)).toEqual(data);
    expect(homePhotos({}).gallery).toHaveLength(6);
  });
});
