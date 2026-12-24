'use client';

import { useTranslation } from '../hooks/useTranslation';

export default function SiteFooter() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();
  return (
    <footer className="sg-footer sg-wrap">
      <span>© {year} Alien Signal</span>
      <span>{t('builtWith')} Next.js</span>
      <a href="/feed.xml">RSS</a>
    </footer>
  );
}
