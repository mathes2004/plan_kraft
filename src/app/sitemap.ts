import type { MetadataRoute } from 'next';
import { navigation } from '@/data/company';
import { updates } from '@/data/updates';
import { origin } from '@/lib/seo';
import { withBasePath } from '@/lib/paths';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(withBasePath(path), origin).href;
  return [
    ...navigation.map(([path]) => ({ url: url(path) })),
    ...updates.map(({ slug, date }) => ({ url: url(`/updates/${slug}`), lastModified: date })),
  ];
}
