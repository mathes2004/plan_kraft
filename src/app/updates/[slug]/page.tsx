import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import UpdateCards from '@/components/UpdateCards';
import { CallToAction } from '@/components/ui';
import { formatDate, updates } from '@/data/updates';
import { withBasePath } from '@/lib/paths';
import { metadata, origin } from '@/lib/seo';

// scripts/build-pages.mjs leaves this route out while there are no posts, because
// a static export cannot contain a dynamic route without pages.
export const dynamicParams = false;
export const generateStaticParams = () => updates.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props['params']) => {
  const { slug } = await params;
  return updates.find((update) => update.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, title, excerpt, photos } = await find(params);
  const base = metadata(title, excerpt || title, `/updates/${slug}`);
  if (!photos[0]) return base;
  const { src, width, height } = photos[0];
  const image = { url: new URL(withBasePath(src), origin).href, width, height };
  return { ...base, openGraph: { ...base.openGraph, images: [image] } };
}

export default async function UpdatePage({ params }: Props) {
  const update = await find(params);
  const more = updates.filter(({ slug }) => slug !== update.slug).slice(0, 3);
  return (
    <>
      <article className="section update-article">
        <div className="container">
          <Link className="text-link" href="/updates">
            ← All Updates
          </Link>
          <header>
            <p className="eyebrow">
              <time dateTime={update.date}>{formatDate(update.date)}</time>
            </p>
            <h1>{update.title}</h1>
          </header>
          {update.body && <p className="update-body">{update.body}</p>}
          <a className="text-link" href={update.url} rel="noopener noreferrer" target="_blank">
            {update.video ? 'Watch on Facebook ↗' : 'View on Facebook ↗'}
          </a>
          {update.photos.length > 0 && (
            <div className="update-photos">
              {update.photos.map(({ src, width, height }, i) => (
                <Image
                  key={src}
                  src={withBasePath(src)}
                  width={width}
                  height={height}
                  alt={`${update.title}, photo ${i + 1} of ${update.photos.length}`}
                  sizes="(max-width: 700px) 86vw, 43vw"
                />
              ))}
            </div>
          )}
        </div>
      </article>
      {more.length > 0 && (
        <section className="section soft" aria-labelledby="more-updates">
          <div className="container">
            <div className="section-heading">
              <h2 id="more-updates">More updates</h2>
            </div>
            <UpdateCards updates={more} />
          </div>
        </section>
      )}
      <CallToAction />
    </>
  );
}
