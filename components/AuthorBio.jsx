'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslation } from '../hooks/useTranslation';

export default function AuthorBio() {
  const { t, language } = useTranslation();
  const [authorName, setAuthorName] = useState('Alien Signal');
  const [authorTitle, setAuthorTitle] = useState('Cosmic Explorer & Digital Storyteller');
  const [authorBio, setAuthorBio] = useState('Transmitting signals from the depths of space and code. Exploring the intersection of technology, creativity, and the unknown. 每個故事都是一次旅程 🛸');

  useEffect(() => {
    // Load settings from localStorage
    if (typeof window !== 'undefined') {
      const savedName = localStorage.getItem('author_name');
      const savedTitle = localStorage.getItem('author_title');
      const savedBio = localStorage.getItem('author_bio');
      
      if (savedName) setAuthorName(savedName);
      if (savedTitle) setAuthorTitle(savedTitle);
      if (savedBio) setAuthorBio(savedBio);
    }
  }, []);

  return (
    <div className="author-bio">
      <div className="author-bio-content">
        <div className="author-avatar">
          <div>
            <Image
              src="/images/avatar.jpg"
              alt="Author Avatar"
              width={80}
              height={80}
              onError={(e) => {
                // Fallback to alien emoji if image doesn't exist
                e.target.style.display = 'none';
                const fallback = e.target.parentElement?.nextSibling;
                if (fallback) fallback.style.display = 'flex';
              }}
            />
          </div>
          <div className="avatar-fallback">👽</div>
        </div>
        <div className="author-info">
          <h3 className="author-name">{authorName}</h3>
          <p className="author-title">{language === 'it' ? t('cosmicExplorer') : authorTitle}</p>
          <p className="author-description">
            {language === 'it' ? t('transmittingSignals') : authorBio}
          </p>
        </div>
      </div>
    </div>
  );
}
