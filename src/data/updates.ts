import posts from './facebook-posts.json';

export interface Update {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  /** ISO timestamp of the Facebook post. */
  date: string;
  url: string;
  video: boolean;
  photos: { src: string; width: number; height: number }[];
}

/**
 * Facebook posts shown as website updates, newest first. The JSON is empty in the
 * repository; scripts/fetch-facebook-posts.mjs fills it in before each deployment.
 */
export const updates = posts as Update[];

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Colombo',
});
export const formatDate = (date: string) => dateFormat.format(new Date(date));
