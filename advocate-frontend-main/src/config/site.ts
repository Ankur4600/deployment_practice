export const siteConfig = {
  name: 'Advocate [Name]',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  themeColor: '#080808',
};

export interface NavItem { key: 'home' | 'about' | 'practiceAreas' | 'insights' | 'problemFinder' | 'contact'; path: string }

export const mainNav: NavItem[] = [
  { key: 'home', path: '/' },
  { key: 'about', path: '/about' },
  { key: 'practiceAreas', path: '/practice-areas' },
  { key: 'insights', path: '/insights' },
  { key: 'problemFinder', path: '/problem-finder' },
  { key: 'contact', path: '/contact' },
];
