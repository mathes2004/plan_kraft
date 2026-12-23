// Copies the Facebook Page's latest posts into the site before a build:
//   src/data/facebook-posts.json  post text, dates and links
//   public/facebook/              the photos (Facebook's own image links expire)
// Needs FACEBOOK_PAGE_TOKEN (see "Facebook updates" in README.md). Without it
// nothing is changed and the site shows Facebook's embedded timeline instead.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = 'https://graph.facebook.com/v27.0/me/published_posts';
const MAX_POSTS = 30;
const MAX_PHOTOS = 8;
const FIELDS =
  'id,message,created_time,permalink_url,full_picture,' +
  'attachments{media_type,media,subattachments.limit(20){type,media}}';

/** Internal project numbers stay off the website (see AGENTS.md). */
export function cleanMessage(message) {
  return message
    .replace(/\r\n?/g, '\n')
    .replace(
      /(?:\p{Extended_Pictographic}\uFE0F?[^\S\n]*)?\bproject[^\S\n]*(?:no\b|number\b|#)[^\S\n]*[.:#–-]*[^\S\n]*\d+[^\S\n]*/giu,
      '',
    )
    .replace(/[^\S\n]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const plain = (text) =>
  text
    .replace(
      /[\p{Extended_Pictographic}\p{Regional_Indicator}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D\u20E3]/gu,
      '',
    )
    .replace(/#(?=[\p{L}\p{N}])/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

function shorten(text, max) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

function photosOf(post) {
  const attachments = post.attachments?.data ?? [];
  const items = attachments.flatMap((a) =>
    a.subattachments?.data?.length ? a.subattachments.data : [a],
  );
  const urls = items.map((item) => item.media?.image?.src).filter(Boolean);
  if (!urls.length && post.full_picture) urls.push(post.full_picture);
  return [...new Set(urls)].slice(0, MAX_PHOTOS);
}

/** Turns one Graph API post into site data, or null when it has no text to show. */
export function toUpdate(post) {
  const message = cleanMessage(post.message ?? '');
  const lines = message.split('\n').map(plain);
  const first = lines.findIndex((line) => /\p{L}/u.test(line));
  if (first < 0) return null;
  const title = shorten(lines[first], 90);
  const words = title
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  // Card summary: the remaining lines, without those that only hold hashtags.
  const rest = message
    .split('\n')
    .slice(first + 1)
    .filter((line) => !/^\s*(?:#\S+\s*)+$/.test(line))
    .map(plain)
    .filter(Boolean)
    .join(' · ');
  return {
    slug: [words, post.id.replace(/\D/g, '').slice(-8)].filter(Boolean).join('-'),
    title,
    excerpt: shorten(rest, 160),
    // The title is shown as the heading, so the body starts after it unless it was cut short.
    body: (title.endsWith('…')
      ? message.split('\n').slice(first)
      : message.split('\n').slice(first + 1)
    )
      .join('\n')
      .trim(),
    date: new Date(post.created_time).toISOString(),
    url: post.permalink_url,
    video: (post.attachments?.data ?? []).some((a) => /video/i.test(a.media_type ?? '')),
    photoUrls: photosOf(post),
  };
}

export async function fetchPosts(token, request = fetch) {
  const query = new URLSearchParams({
    fields: FIELDS,
    limit: String(MAX_POSTS),
    access_token: token,
  });
  const response = await request(`${API}?${query}`, { signal: AbortSignal.timeout(30_000) });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !Array.isArray(result.data)) {
    throw new Error(
      `Facebook refused the request: ${result.error?.message ?? `HTTP ${response.status}`}`,
    );
  }
  return result.data.map(toUpdate).filter(Boolean);
}

async function main() {
  const token = process.env.FACEBOOK_PAGE_TOKEN?.trim();
  if (!token) {
    console.log('FACEBOOK_PAGE_TOKEN is not set: keeping the embedded Facebook timeline.');
    return;
  }
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const photoDirectory = join(root, 'public/facebook');
  const updates = await fetchPosts(token);
  if (!updates.length) throw new Error('Facebook returned no posts with text.');

  const sharp = (await import('sharp')).default;
  rmSync(photoDirectory, { recursive: true, force: true });
  mkdirSync(photoDirectory, { recursive: true });
  const posts = [];
  for (const { photoUrls, ...update } of updates) {
    const photos = [];
    for (const [index, url] of photoUrls.entries()) {
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const name = `${update.slug}-${index + 1}.jpg`;
        const { width, height } = await sharp(Buffer.from(await response.arrayBuffer()))
          .rotate()
          .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 82 })
          .toFile(join(photoDirectory, name));
        photos.push({ src: `/facebook/${name}`, width, height });
      } catch (error) {
        console.warn(`Skipped photo ${index + 1} of "${update.title}": ${error.message}`);
      }
    }
    posts.push({ ...update, photos });
  }
  writeFileSync(join(root, 'src/data/facebook-posts.json'), `${JSON.stringify(posts, null, 2)}\n`);
  console.log(`Saved ${posts.length} Facebook posts.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
