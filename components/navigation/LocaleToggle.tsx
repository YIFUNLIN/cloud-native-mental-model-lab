'use client';

import { useLocale } from '../../store/locale-context';

export function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  return <div className="locale-toggle" aria-label="Language switch"><button className={locale === 'zh-TW' ? 'active' : ''} type="button" onClick={() => setLocale('zh-TW')}>繁中</button><button className={locale === 'en' ? 'active' : ''} type="button" onClick={() => setLocale('en')}>EN</button></div>;
}

