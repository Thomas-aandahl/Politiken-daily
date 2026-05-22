export interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
  emne: string;
  timeAgo: string;
}

function classifyTopic(title: string): string {
  const t = title.toLowerCase();
  if (/klima|co2|miljø|energi|grøn|vind|sol|natur|hav|overstro|drivhus/.test(t)) return 'Klima';
  if (/senat|parlament|forlig|minister|parti|valg|stemm|politisk|regering|lov|borger/.test(t)) return 'Politik';
  if (/google|samsung|apple|ai|tech|software|digital|app|robot|chatgpt|openai|computer/.test(t)) return 'Tech';
  if (/benzin|pris|told|kurs|inflation|vækst|økonom|aktie|rente|euro|dollar|job/.test(t)) return 'Økonomi';
  if (/fodbold|vm|em|ol|sport|strejke|kamp|spil|atlet|løb|svøm|cykel|tennis/.test(t)) return 'Sport';
  if (/forskning|sundhed|virus|ebola|tuberkulose|vaccin|sygdom|læge|hospital|dna/.test(t)) return 'Videnskab';
  if (/kultur|kunst|film|musik|bog|teater|festival|museum|pris|forfatter/.test(t)) return 'Kultur';
  return 'Udland';
}

function parseTimeAgo(pubDate: string): string {
  try {
    const date = new Date(pubDate);
    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 60) return `${diffMin} min siden`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr} t siden`;
    return `${Math.floor(diffHr / 24)} dage siden`;
  } catch {
    return '';
  }
}

function extractText(tag: string, xml: string): string {
  const cdataMatch = xml.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`));
  if (cdataMatch) return cdataMatch[1].trim();
  const plainMatch = xml.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`));
  return plainMatch?.[1]?.trim() ?? '';
}

export function parseRSS(xml: string): NewsItem[] {
  const rawItems = xml.match(/<item>([\s\S]*?)<\/item>/g) ?? [];
  return rawItems.slice(0, 12).map(item => {
    const title = extractText('title', item);
    const link = extractText('link', item);
    const pubDate = extractText('pubDate', item);
    const description = extractText('description', item);
    return {
      title,
      link,
      pubDate,
      description,
      emne: classifyTopic(title),
      timeAgo: parseTimeAgo(pubDate),
    };
  }).filter(item => item.title.length > 0);
}
