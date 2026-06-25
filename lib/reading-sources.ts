import { XMLParser } from 'fast-xml-parser';

export const defaultReadingFeeds = [
  {
    name: 'BBC Mundo',
    url: 'https://feeds.bbci.co.uk/mundo/rss.xml'
  },
  {
    name: 'Prensa Libre Guatemala',
    url: 'https://www.prensalibre.com/feed/'
  }
];

export async function getSpanishNewsSeed() {
  for (const feed of defaultReadingFeeds) {
    try {
      const res = await fetch(feed.url, { next: { revalidate: 60 * 60 * 6 } });
      if (!res.ok) continue;
      const xml = await res.text();
      const parser = new XMLParser({ ignoreAttributes: false });
      const parsed = parser.parse(xml);
      const items = parsed?.rss?.channel?.item || parsed?.feed?.entry || [];
      const item = Array.isArray(items) ? items[0] : items;
      if (!item) continue;

      return {
        source_type: 'news_rss',
        source_name: feed.name,
        source_title: item.title || 'Noticia en español',
        source_url: item.link?.href || item.link || '',
        description: item.description || item.summary || ''
      };
    } catch {
      continue;
    }
  }

  return null;
}

export const publicDomainLiteratureSeeds = [
  {
    source_type: 'literature_public_domain',
    source_name: 'Don Quijote de la Mancha',
    source_title: 'Miguel de Cervantes: Don Quijote',
    source_url: 'https://www.gutenberg.org/ebooks/2000',
    description: 'A classic Spanish novel about ideals, imagination, and reality.'
  },
  {
    source_type: 'literature_public_domain',
    source_name: 'Rimas',
    source_title: 'Gustavo Adolfo Bécquer: Rimas',
    source_url: 'https://www.gutenberg.org/ebooks/10814',
    description: 'Classic Spanish poetry about love, memory, and emotion.'
  },
  {
    source_type: 'literature_public_domain',
    source_name: 'Tradiciones peruanas',
    source_title: 'Ricardo Palma: Tradiciones peruanas',
    source_url: 'https://www.gutenberg.org/ebooks/21282',
    description: 'Short literary traditions from Latin America.'
  }
];

export function getLiteratureSeed(date: string) {
  const index = Math.abs(date.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0)) % publicDomainLiteratureSeeds.length;
  return publicDomainLiteratureSeeds[index];
}
