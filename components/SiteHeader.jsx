'use client';

import Link from "next/link";
import AlienWordmark, { AlienMark } from "./AlienWordmark";
import MobileMenu from "./MobileMenu";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import dynamic from 'next/dynamic';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from '../hooks/useTranslation';

const QuickCapture = dynamic(() => import('./QuickCapture'), { ssr: false });

export default function SiteHeader() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showQuickCapture, setShowQuickCapture] = useState(false);
  const pathname = usePathname();
  const { t } = useTranslation();
  const isHome = pathname === '/';

  // The Admin page is not in the menu: it opens at /admin.
  // Skills is hidden for now: see app/_skills/page.jsx.
  const links = [
    { href: '/blog', label: t('blog') },
    { href: '/about', label: t('about') },
  ];

  useEffect(() => {
    const checkAuth = () => {
      const auth = sessionStorage.getItem('admin_authenticated');
      setIsAdmin(auth === 'true');
    };
    
    checkAuth();
    window.addEventListener('storage', checkAuth);
    window.addEventListener('adminAuthChanged', checkAuth);
    
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('adminAuthChanged', checkAuth);
    };
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAdmin(false);
    window.dispatchEvent(new Event('adminAuthChanged'));
    window.location.href = '/';
  };

  const handleQuickCapture = () => {
    setShowQuickCapture(true);
  };

  return (
    <>
      {showQuickCapture && (
        <QuickCapture
          onClose={() => setShowQuickCapture(false)}
          onPostCreated={(slug) => {
            setShowQuickCapture(false);
            window.location.href = `/blog/${slug}`;
          }}
        />
      )}
      
      {/* On the home the big sign is the name, so the header keeps only the mark. */}
      <header className={`sg-header sg-wrap ${isHome && !isAdmin ? 'sg-header--home' : ''}`}>
        <Link className="sg-brand" href="/" aria-label="Alien Signal, home">
          {isHome ? <AlienMark /> : <AlienWordmark className="sg-brand-name" />}
        </Link>

        <nav className="sg-nav" aria-label="Primary">
          {links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
              {label}
            </Link>
          ))}
          <LanguageSwitcher />
        </nav>

        <MobileMenu
          links={links}
          isAdmin={isAdmin}
          onLogout={handleLogout}
          onQuickCapture={handleQuickCapture}
        />
      </header>

      {isAdmin && pathname === '/' && (
        <div className="admin-bar">
          <div className="admin-bar-content">
            <span className="admin-badge"> Admin Mode Active</span>
            <div className="admin-bar-actions">
              <Link href="/settings" className="admin-settings"> Settings</Link>
              <button onClick={handleLogout} className="admin-logout">
                 Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
