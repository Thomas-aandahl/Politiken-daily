import { useEffect, useState } from 'react';

import { NewsItem, parseRSS } from '@/utils/rssParser';

// Mulige Politiken RSS-URLs (prøves i rækkefølge efter login)
const POLITIKEN_FEEDS = [
  'https://politiken.dk/rss/',
  'https://politiken.dk/feeds/rssfeed/',
  'https://politiken.dk/feeds/',
  'https://politiken.dk/rss/seneste/',
];

const DR_FEED = 'https://www.dr.dk/nyheder/service/feeds/allenyheder';

const FALLBACK: NewsItem[] = [
  { title: 'Israels parlament stemmer for at opløse sig selv', link: 'https://politiken.dk/s?q=Israel+parlament', pubDate: '', description: '', emne: 'Udland', timeAgo: '25 min siden' },
  { title: 'Benzinpriserne stiger til højeste niveau i flere år', link: 'https://politiken.dk/s?q=benzinpriser', pubDate: '', description: '', emne: 'Økonomi', timeAgo: '49 min siden' },
  { title: 'Disney og Apple indgår samarbejde med TV 2', link: 'https://politiken.dk/s?q=Disney+Apple+TV2', pubDate: '', description: '', emne: 'Tech', timeAgo: '1 t siden' },
  { title: 'Nu kan CO2 fanges og opbevares i Kalundborg', link: 'https://politiken.dk/s?q=CO2+Kalundborg', pubDate: '', description: '', emne: 'Klima', timeAgo: '2 t siden' },
  { title: 'EU baner vejen for handelsaftale mens Trump-deadline lurer', link: 'https://politiken.dk/s?q=EU+handelsaftale+Trump', pubDate: '', description: '', emne: 'Udland', timeAgo: '3 t siden' },
  { title: 'Googles søgemaskine kan snart booke restaurantbesøg for dig', link: 'https://politiken.dk/s?q=Google+restaurantbooking', pubDate: '', description: '', emne: 'Tech', timeAgo: '4 t siden' },
];

export type NewsSource = 'politiken' | 'dr' | 'fallback';

export function usePolitikenNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<NewsSource>('fallback');

  useEffect(() => {
    let mounted = true;

    async function fetchNews() {
      // 1. Prøv Politiken (virker på iPhone efter WebView-login)
      for (const url of POLITIKEN_FEEDS) {
        try {
          const r = await fetch(url, { credentials: 'include' });
          if (!r.ok) continue;
          const xml = await r.text();
          const items = parseRSS(xml);
          if (items.length > 0 && mounted) {
            // Lav Politiken-søgelinks for hvert item
            const withLinks = items.map(item => ({
              ...item,
              link: item.link || `https://politiken.dk/s?q=${encodeURIComponent(item.title)}`,
            }));
            setNews(withLinks);
            setSource('politiken');
            setLoading(false);
            return;
          }
        } catch {
          // Prøv næste
        }
      }

      // 2. Fald tilbage til DR Nyheder
      try {
        const r = await fetch(DR_FEED);
        const xml = await r.text();
        const items = parseRSS(xml);
        if (mounted) {
          setNews(items.length > 0 ? items : FALLBACK);
          setSource(items.length > 0 ? 'dr' : 'fallback');
          setLoading(false);
        }
      } catch {
        if (mounted) {
          setNews(FALLBACK);
          setSource('fallback');
          setLoading(false);
        }
      }
    }

    fetchNews();
    return () => { mounted = false; };
  }, []);

  return { news, loading, source };
}
