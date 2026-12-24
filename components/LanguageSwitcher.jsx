'use client';
import { useTranslation } from '../hooks/useTranslation';
import { playAlienSound } from '../lib/alienSound';

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useTranslation();

  const handleToggle = () => {
    playAlienSound();
    toggleLanguage();
  };

  const label = language === 'en' ? 'Passa all’italiano' : 'Switch to English';

  return (
    <button onClick={handleToggle} className="sg-lang" aria-label={label} title={label}>
      <span className={language === 'en' ? 'is-on' : ''}>EN</span>
      {' / '}
      <span className={language === 'it' ? 'is-on' : ''}>IT</span>
    </button>
  );
}
