'use client';

import { useEffect, useRef, useState } from 'react';

const FEED_HEIGHT = 620;

function pluginUrl(pageUrl: string, width: number) {
  // The Page Plugin wants the canonical facebook.com address of the page.
  const href = pageUrl.replace('://web.facebook.com', '://www.facebook.com');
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
 * Embeds the Facebook Page Plugin timeline. The iframe is only created when the
 * section approaches the viewport, so Facebook's scripts and cookies don't slow
 * down or affect visitors who never scroll this far.
 */
export default function FacebookFeed({ pageUrl }: { pageUrl: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el || width) return;
    const load = () => setWidth(Math.round(Math.min(500, Math.max(180, el.clientWidth))));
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
  }, [width]);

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
