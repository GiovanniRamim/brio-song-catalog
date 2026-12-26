import { Song } from '../models/interfaces';

/**
 * Parses a song catalog. Only the `youtubeId` column is required.
 * Rows with an invalid or repeated video ID are skipped and reported through `onSkip`.
 */
export function parseSongCsv(csv: string, onSkip?: (line: number, reason: string) => void): Song[] {
  const rows = parseRows(csv.replace(/^\uFEFF/, '')).filter((row) => row.some((v) => v.trim()));
  if (!rows.length) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  const column = (name: string) => headers.indexOf(name);
  if (column('youtubeid') < 0) throw new Error('CSV must have a youtubeId column.');

  const seen = new Set<string>();
  return rows.slice(1).flatMap((row, index) => {
    const cell = (name: string) => (row[column(name)] ?? '').trim();
    const youtubeId = parseYoutubeId(cell('youtubeid'));
    if (!youtubeId || seen.has(youtubeId)) {
      onSkip?.(index + 2, youtubeId ? 'repeated video ID' : 'invalid video ID');
      return [];
    }
    seen.add(youtubeId);
    return [
      {
        id: youtubeId,
        title: cell('title') || youtubeId,
        artist: cell('artist'),
        album: cell('album'),
        youtubeId,
      },
    ];
  });
}

export function parseYoutubeId(value: string): string | null {
  const candidate = value.trim();
  if (/^[\w-]{11}$/.test(candidate)) return candidate;

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  let id: string | null | undefined;
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    id = url.pathname.split('/')[1];
  } else if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
    id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1];
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

function parseRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (char === '"') {
      if (quoted && csv[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && csv[i + 1] === '\n') i++;
      rows.push([...row, cell]);
      row = [];
      cell = '';
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error('CSV contains an unclosed quoted field.');
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}
