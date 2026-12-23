'use client';

// Static export (GitHub Pages) has no image optimization server, so
// scripts/build-pages.mjs writes resized WebP copies of every bundled raster
// image and Facebook photo next to the original as `<name>.w<width>.webp`. This loader points the
// generated srcset at those copies.

export default function staticImageLoader({ src, width }: { src: string; width: number }) {
  if (!/\/(?:_next\/static\/media|facebook)\/[^/?#]+\.(?:jpe?g|png)$/i.test(src)) return src;
  return src.replace(/\.(?:jpe?g|png)$/i, `.w${width}.webp`);
}
