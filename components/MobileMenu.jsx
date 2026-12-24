'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from '../hooks/useTranslation';

/**
 * Phone menu: a "Menu" button that opens a plain full-screen list.
 */
export default function MobileMenu({ links, isAdmin, onLogout, onQuickCapture }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { t } = useTranslation();

  // Prevent body scroll when menu is open - Robust iOS fix
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      
      // Lock body scroll
      document.body.classList.add('mobile-menu-open');
      document.body.style.top = `-${scrollY}px`;
      
      return () => {
        // Restore scroll position
        document.body.classList.remove('mobile-menu-open');
        document.body.style.top = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Keyboard navigation for menu items
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      // Get all focusable menu items
      const menuItemsElements = document.querySelectorAll(
        '.sg-menu a, .sg-menu button, .sg-menu-toggle'
      );
      const currentIndex = Array.from(menuItemsElements).findIndex(
        el => el === document.activeElement
      );

      switch(e.key) {
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          // Return focus to toggle button
          document.querySelector('.sg-menu-toggle')?.focus();
          break;

        case 'ArrowDown':
          e.preventDefault();
          if (menuItemsElements.length > 0) {
            const nextIndex = (currentIndex + 1) % menuItemsElements.length;
            menuItemsElements[nextIndex]?.focus();
          }
          break;

        case 'ArrowUp':
          e.preventDefault();
          if (menuItemsElements.length > 0) {
            const prevIndex = currentIndex <= 0 ? menuItemsElements.length - 1 : currentIndex - 1;
            menuItemsElements[prevIndex]?.focus();
          }
          break;

        case 'Home':
          e.preventDefault();
          menuItemsElements[0]?.focus();
          break;

        case 'End':
          e.preventDefault();
          menuItemsElements[menuItemsElements.length - 1]?.focus();
          break;

        case 'Tab':
          // Trap focus within menu
          const firstItem = menuItemsElements[0];
          const lastItem = menuItemsElements[menuItemsElements.length - 1];

          if (e.shiftKey && document.activeElement === firstItem) {
            e.preventDefault();
            lastItem?.focus();
          } else if (!e.shiftKey && document.activeElement === lastItem) {
            e.preventDefault();
            firstItem?.focus();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    // Focus first menu item when menu opens
    const firstMenuItem = document.querySelector('.sg-menu a');
    firstMenuItem?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <>
      <button
        className="sg-menu-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="sg-menu"
      >
        {isOpen ? t('close') : 'Menu'}
      </button>

      {isOpen && (
        <nav className="sg-menu" id="sg-menu" aria-label="Menu">
          {[{ href: '/', label: t('home') }, ...links].map(({ href, label }) => (
            <Link key={href} href={href} onClick={close} aria-current={pathname === href ? 'page' : undefined}>
              {label}
            </Link>
          ))}

          {isAdmin && (
            <>
              <button onClick={() => { close(); onQuickCapture?.(); }}>Quick Capture</button>
              <Link href="/settings" onClick={close}>{t('settings')}</Link>
              <button onClick={() => { close(); onLogout?.(); }}>{t('logout')}</button>
            </>
          )}

          <LanguageSwitcher />
        </nav>
      )}
    </>
  );
}
