'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus, Sun, Moon, Languages } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { Logo } from './Logo';

export function Header({ onOpenReportDrawer }: { onOpenReportDrawer?: () => void }) {
  const pathname = usePathname();
  const { lang, setLang, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const bn = lang === 'bn';
  const links = [
    ['/', t.navLiveFeed], ['/heatmap', bn ? 'মানচিত্র' : 'Map'],
    ['/statistics', t.navStats], ['/directory', t.navDirectory],
    ['/how-it-works', bn ? 'যেভাবে কাজ করে' : 'How it works'],
  ];
  const action = <><Plus size={18}/><span>{bn ? 'অভিযোগ করুন' : 'File a report'}</span></>;
  return (
    <header className="mast">
      <div className="wrap">
        <Link href="/" className="brand"><Logo/>{t.appName}</Link>
        <nav aria-label={bn ? 'মূল মেনু' : 'Main'}>
          {links.map(([url, label]) => <Link key={url} href={url} aria-current={pathname === url ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <div className="tools">
          <button onClick={() => setLang(bn ? 'en' : 'bn')} aria-label={bn ? 'Switch to English' : 'বাংলায় দেখুন'}>
            <Languages size={17}/>{bn ? 'EN' : 'বাংলা'}
          </button>
          <button onClick={toggleTheme} aria-label={bn ? 'থিম বদলান' : 'Change theme'}>
            {theme === 'dark' ? <Sun size={19}/> : <Moon size={19}/>}
          </button>
          {onOpenReportDrawer ? <button className="cta" onClick={onOpenReportDrawer}>{action}</button>
            : <Link className="cta" href="/report">{action}</Link>}
        </div>
      </div>
    </header>
  );
}
