'use client';

import Link from "next/link";
import PostCard from "@/components/PostCard";
import { useTranslation } from "@/hooks/useTranslation";

export default function HomeContent({ latest }) {
  const { t } = useTranslation();
  const [first, ...others] = latest;

  return (
    <section className="sg-wrap sg-latest">
      <h2 className="sg-hidden">{t('latestTransmissions')}</h2>

      {first && <PostCard post={first} size="large" priority />}

      {others.length > 0 && (
        <>
          <div className="sg-posts">
            {others.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
          <Link className="sg-go" href="/blog">{t('viewAllLogs')} →</Link>
        </>
      )}
    </section>
  );
}
