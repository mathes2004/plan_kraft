import Image from 'next/image';
import Link from 'next/link';
import { formatDate, type Update } from '@/data/updates';
import { withBasePath } from '@/lib/paths';

export default function UpdateCards({
  updates,
  headingLevel: Heading = 'h3',
}: {
  updates: Update[];
  headingLevel?: 'h2' | 'h3';
}) {
  return (
    <div className="update-grid">
      {updates.map(({ slug, title, excerpt, date, photos }) => (
        <article className="update-card" key={slug}>
          {photos[0] && (
            <div className="update-photo">
              <Image
                src={withBasePath(photos[0].src)}
                alt=""
                fill
                sizes="(max-width: 700px) 86vw, (max-width: 1000px) 42vw, 28vw"
              />
            </div>
          )}
          <div className="update-copy">
            <time dateTime={date}>{formatDate(date)}</time>
            <Heading>
              <Link href={`/updates/${slug}`}>{title}</Link>
            </Heading>
            {excerpt && <p>{excerpt}</p>}
            <span className="update-more" aria-hidden="true">
              Read more →
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}
