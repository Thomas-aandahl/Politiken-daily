import { useEffect, useState } from 'react';
import { NewsItem, parseRSS } from '@/utils/rssParser';

// Fallback news if RSS fetch fails (e.g. on web due to CORS)
const FALLBACK: NewsItem[] = [
  { title: 'Israels parlament stemmer for at opløse sig selv', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Udland', timeAgo: '25 min siden' },
  { title: 'Benzinpriserne stiger til højeste niveau i flere år', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Økonomi', timeAgo: '49 min siden' },
  { title: 'Disney og Apple indgår samarbejde med TV 2', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Tech', timeAgo: '1 t siden' },
  { title: 'Nu kan CO2 fanges og opbevares i Kalundborg', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Klima', timeAgo: '2 t siden' },
  { title: 'EU baner vejen for at implementere handelsaftale, mens Trump-deadline lurer', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Udland', timeAgo: '3 t siden' },
  { title: 'Googles søgemaskine kan snart booke restaurantbesøg for dig', link: 'https://www.dr.dk', pubDate: '', description: '', emne: 'Tech', timeAgo: '4 t siden' },
];

export function useDRNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://www.dr.dk/nyheder/service/feeds/allenyheder', { signal: controller.signal })
      .then(r => r.text())
      .then(xml => {
        const parsed = parseRSS(xml);
        setNews(parsed.length > 0 ? parsed : FALLBACK);
        setLive(parsed.length > 0);
        setLoading(false);
      })
      .catch(() => {
        setNews(FALLBACK);
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return { news, loading, live };
}
