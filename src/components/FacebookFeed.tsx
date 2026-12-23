'use client';

import { useEffect, useRef, useState } from 'react';

const FEED_HEIGHT = 620;

// Facebook's plugins want canonical www.facebook.com addresses.
const canonical = (url: string) =>
  url.replace(/:\/\/(web|m)\.facebook\.com/, '://www.facebook.com');

function postUrl(post: string, width: number) {
  const params = new URLSearchParams({
    href: canonical(post),
    show_text: 'true',
    width: String(width),
  });
  return `https://www.facebook.com/plugins/post.php?${params}`;
}

function pluginUrl(pageUrl: string, width: number) {
  const href = canonical(pageUrl);
  const params = new URLSearchParams({
    href,
    tabs: 'timeline',
    width: String(width),
    height: String(FEED_HEIGHT),
    small_header: 'false',
    adapt_container_width: 'true',
    hide_cover: 'false',
    show_facepile: 'false',
  });
  return `https://www.facebook.com/plugins/page.php?${params}`;
}

/**
 * Embeds the listed public posts (Embedded Posts plugin) or, when there are
 * none, the Facebook Page Plugin timeline. The iframe is only created when the
 * section approaches the viewport, so Facebook's scripts and cookies don't slow
 * down or affect visitors who never scroll this far.
 */
export default function FacebookFeed({
  pageUrl,
  posts = [],
}: {
  pageUrl: string;
  posts?: string[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el || width) return;
    // Page Plugin: 180–500 px wide. Embedded Posts: at least 350 px.
    const load = () =>
      setWidth(Math.round(Math.min(500, Math.max(posts.length ? 350 : 180, el.clientWidth))));
    if (!('IntersectionObserver' in window)) return load();
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [width, posts.length]);

  if (posts.length) {
    return (
      <div className="facebook-feed facebook-posts" ref={box} style={{ minHeight: FEED_HEIGHT }}>
        {width ? (
          posts.map((post, i) => (
            <iframe
              key={post}
              src={postUrl(post, width)}
              width={width}
              height={560}
              title={`Plan Kraft Facebook post ${i + 1}`}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; web-share"
            />
          ))
        ) : (
          <a
            className="facebook-feed-placeholder"
            href={pageUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Loading our latest Facebook posts…
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="facebook-feed" ref={box} style={{ minHeight: FEED_HEIGHT }}>
      {width ? (
        <iframe
          src={pluginUrl(pageUrl, width)}
          width={width}
          height={FEED_HEIGHT}
          title="Latest Plan Kraft posts on Facebook"
          loading="lazy"
          allow="encrypted-media; picture-in-picture; web-share"
        />
      ) : (
        <a
          className="facebook-feed-placeholder"
          href={pageUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Loading our latest Facebook posts…
        </a>
      )}
    </div>
  );
}
