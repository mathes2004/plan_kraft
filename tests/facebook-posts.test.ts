import { describe, expect, it, vi } from 'vitest';
// @ts-expect-error The build script is plain JavaScript without type declarations.
import { cleanMessage, fetchPosts, toUpdate } from '../scripts/fetch-facebook-posts.mjs';

const post = {
  id: '100079744326955_1234567890',
  message:
    '🏠 Bathroom Waterproofing Project Completed – #BATTICALOA 💧\n✅ Project No: 350\n👤 Client: Example Group\n📍 Batticaloa\n#Waterproofing #SriLanka',
  created_time: '2026-12-18T07:00:00+0000',
  permalink_url: 'https://www.facebook.com/1/posts/2',
  full_picture: 'https://cdn.example/cover.jpg',
  attachments: {
    data: [
      {
        media_type: 'album',
        media: { image: { src: 'https://cdn.example/a.jpg' } },
        subattachments: {
          data: [
            { media: { image: { src: 'https://cdn.example/a.jpg' } } },
            { media: { image: { src: 'https://cdn.example/b.jpg' } } },
          ],
        },
      },
    ],
  },
};

describe('Facebook posts', () => {
  it('turns a post into a website update without its project number', () => {
    expect(toUpdate(post)).toEqual({
      slug: 'bathroom-waterproofing-project-completed-batticaloa-34567890',
      title: 'Bathroom Waterproofing Project Completed – BATTICALOA',
      excerpt: 'Client: Example Group · Batticaloa',
      body: '👤 Client: Example Group\n📍 Batticaloa\n#Waterproofing #SriLanka',
      date: '2026-12-18T07:00:00.000Z',
      url: 'https://www.facebook.com/1/posts/2',
      video: false,
      photoUrls: ['https://cdn.example/a.jpg', 'https://cdn.example/b.jpg'],
    });
  });
  it('removes only the project number', () => {
    expect(cleanMessage('✅ Project No: 350 👤 Client: A')).toBe('👤 Client: A');
    expect(cleanMessage('Project #12 done. Call 074 038 8334')).toBe('done. Call 074 038 8334');
    expect(cleanMessage('Our project now has 3 floors')).toBe('Our project now has 3 floors');
  });
  it('skips posts without text and falls back to the main picture', () => {
    expect(toUpdate({ ...post, message: undefined })).toBeNull();
    expect(toUpdate({ ...post, message: '🏠' })).toBeNull();
    expect(toUpdate({ ...post, attachments: undefined }).photoUrls).toEqual([post.full_picture]);
  });
  it('reports Facebook errors without revealing the token', async () => {
    const request = vi.fn(async () =>
      Response.json({ error: { message: 'Session has expired' } }, { status: 400 }),
    );
    const error = await fetchPosts('secret-token', request).catch((e: Error) => e);
    expect(error.message).toContain('Session has expired');
    expect(error.message).not.toContain('secret-token');
  });
});
