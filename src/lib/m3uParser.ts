import type { TvChannel } from '../types/tete';

function inferCategory(group: string, name: string): TvChannel['category'] {
  const text = `${group} ${name}`.toLowerCase();
  if (/spor|sport|beIN|tivibu spor|trt spor|a spor|fb tv|gs tv/i.test(text)) return 'Spor';
  if (/haber|news|cnn|ntv|habertürk|haberturk|bloomberg|sözcü|halk|tv100|a haber|tele1|24 tv|ülke/i.test(text)) return 'Haber';
  if (/belgesel|documentary|nat geo|dmax|tlc|discovery|history|trt belgesel/i.test(text)) return 'Belgesel';
  if (/müzik|muzik|music|kral|power|dream|number1|nr1|trt müzik/i.test(text)) return 'Müzik';
  if (/çocuk|cocuk|kids|cartoon|minika|trt çocuk|disney/i.test(text)) return 'Çocuk';
  return 'Ulusal';
}

function makeShortName(name: string): string {
  const parts = name.replace(/[^\p{L}\p{N}\s]/gu, '').trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0].slice(0, 2) + parts[1].slice(0, 2)).toUpperCase();
  }
  return name.slice(0, 4).toUpperCase();
}

export function parseM3UPlaylist(m3uText: string, maxItems = 120): TvChannel[] {
  const lines = m3uText.split(/\r?\n/);
  const result: TvChannel[] = [];
  let pendingName = '';
  let pendingGroup = '';
  let pendingLogo = '';

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (line.startsWith('#EXTINF:')) {
      const logoMatch = line.match(/tvg-logo="([^"]+)"/i);
      const groupMatch = line.match(/group-title="([^"]+)"/i);
      const commaIdx = line.lastIndexOf(',');
      pendingLogo = logoMatch?.[1] || '';
      pendingGroup = groupMatch?.[1] || '';
      pendingName = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : 'Kanal';
      // Remove resolution / geo tags cleanly
      pendingName = pendingName.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s*\[[^\]]*\]\s*/g, ' ').trim();
    } else if (/^https?:\/\//i.test(line) && pendingName) {
      result.push({
        id: `m3u-${result.length}-${pendingName.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12)}`,
        name: pendingName,
        shortName: makeShortName(pendingName),
        category: inferCategory(pendingGroup, pendingName),
        url: line,
        logoUrl: pendingLogo || undefined,
        description: pendingGroup || 'M3U Canlı Yayın',
        isCustom: true,
      });
      pendingName = '';
      pendingGroup = '';
      pendingLogo = '';
      if (result.length >= maxItems) break;
    }
  }

  return result;
}
