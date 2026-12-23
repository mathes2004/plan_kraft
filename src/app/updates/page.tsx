import FacebookFeed from '@/components/FacebookFeed';
import UpdateCards from '@/components/UpdateCards';
import { CallToAction, PageIntro } from '@/components/ui';
import { company } from '@/data/company';
import { featuredFacebookPosts } from '@/data/facebook';
import { updates } from '@/data/updates';
import { metadata } from '@/lib/seo';
export const generateMetadata = () =>
  metadata(
    'Latest Updates',
    'Recently completed waterproofing projects, site photos and news from the Plan Kraft team in Sri Lanka.',
    '/updates',
  );
export default function Updates() {
  return (
    <>
      <PageIntro eyebrow="LATEST UPDATES" title="Fresh from the site.">
        <p>Recently completed projects, site photos and news from the Plan Kraft team.</p>
        <a className="text-link" href={company.facebook} rel="noopener noreferrer" target="_blank">
          Follow Us on Facebook ↗
        </a>
      </PageIntro>
      <section className="section" aria-label="All updates">
        <div className="container">
          {updates.length ? (
            <UpdateCards updates={updates} headingLevel="h2" />
          ) : (
            <FacebookFeed pageUrl={company.facebook} posts={featuredFacebookPosts} />
          )}
        </div>
      </section>
      <CallToAction />
    </>
  );
}
