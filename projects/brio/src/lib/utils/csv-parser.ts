import { Song } from '../models/song.model';

export function parseSongCsv(csv: string): Song[] {
  const rows = parseRows(csv.replace(/^\uFEFF/, ''));
  const nonEmptyRows = rows.filter((row) => row.some((value) => value.trim() !== ''));
  if (nonEmptyRows.length === 0) {
    return [];
  }

  const headers = nonEmptyRows[0].map((header) => header.trim().toLowerCase());
  const titleIndex = headers.indexOf('title');
  const artistIndex = headers.indexOf('artist');
  const albumIndex = headers.indexOf('album');
  const youtubeIdIndex = headers.indexOf('youtubeid');

  if (youtubeIdIndex < 0) {
    throw new Error('CSV must have a youtubeId column.');
  }

  const seenIds = new Set<string>();
  return nonEmptyRows.slice(1).map((row, index) => {
    const line = index + 2;
    const title = (row[titleIndex] ?? '').trim();
    const artist = (row[artistIndex] ?? '').trim();
    const album = albumIndex < 0 ? '' : (row[albumIndex] ?? '').trim();
    const youtubeId = parseYoutubeId(row[youtubeIdIndex] ?? '');

    if (!youtubeId) {
      throw new Error(`CSV line ${line} has an invalid YouTube video ID.`);
    }
    if (seenIds.has(youtubeId)) {
      throw new Error(`CSV line ${line} repeats YouTube video ID "${youtubeId}".`);
    }

    seenIds.add(youtubeId);
    return { id: youtubeId, title: title || youtubeId, artist, album, youtubeId };
  });
}

function parseYoutubeId(value: string): string | null {
  const candidate = value.trim();
  if (/^[\w-]{11}$/.test(candidate)) {
    return candidate;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    try {
      url = new URL(`https://${candidate}`);
    } catch {
      return null;
    }
  }

  const hostname = url.hostname.toLowerCase();
  let videoId: string | null = null;
  if (hostname === 'youtu.be' || hostname === 'www.youtu.be') {
    videoId = url.pathname.split('/').filter(Boolean)[0] ?? null;
  } else if (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) {
    videoId =
      url.searchParams.get('v') ??
      url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1] ??
      null;
  }

  return videoId && /^[\w-]{11}$/.test(videoId) ? videoId : null;
}

function parseRows(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < csv.length; index += 1) {
    const character = csv[index];

    if (character === '"') {
      if (quoted && csv[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && csv[index + 1] === '\n') {
        index += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }

  if (quoted) {
    throw new Error('CSV contains an unclosed quoted field.');
  }
  if (cell || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}
