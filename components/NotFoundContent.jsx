'use client';

import Link from 'next/link';
import { useTranslation } from '../hooks/useTranslation';

export default function NotFoundContent() {
  const { t } = useTranslation();

  return (
    <section className="sg-page sg-wrap">
      <div className="sg-page-head">
        <h1>{t('signalLost')}</h1>
        <p className="sg-lead">{t('transmissionNotFound')}</p>
        <p className="sg-meta">404, {t('notFound')}</p>
      </div>
      <Link className="sg-go" href="/blog">{t('logbook')} →</Link>
    </section>
  );
}
