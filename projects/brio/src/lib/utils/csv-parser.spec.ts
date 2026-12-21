import { describe, expect, it } from 'vitest';
import { parseSongCsv } from './csv-parser';

describe('parseSongCsv', () => {
  it('parses quoted values, escaped quotes, and optional columns', () => {
    const songs = parseSongCsv(
      'title,artist,album,youtubeId\r\n"A ""Bright"" Morning",Artist,"Album, Vol. 1",abcdefghijk',
    );

    expect(songs).toEqual([
      {
        id: 'abcdefghijk',
        title: 'A "Bright" Morning',
        artist: 'Artist',
        album: 'Album, Vol. 1',
        youtubeId: 'abcdefghijk',
      },
    ]);
  });

  it('returns an empty list for a header-only catalog', () => {
    expect(parseSongCsv('title,artist,album,youtubeId\n')).toEqual([]);
  });

  it('loads catalogs with only a youtubeId column and accepts YouTube URLs', () => {
    expect(
      parseSongCsv(
        'customField,youtubeId\nunused,https://www.youtube.com/watch?v=abcdefghijk&list=playlist\n',
      ),
    ).toEqual([
      {
        id: 'abcdefghijk',
        title: 'abcdefghijk',
        artist: '',
        album: '',
        youtubeId: 'abcdefghijk',
      },
    ]);
  });

  it('requires the youtubeId column', () => {
    expect(() => parseSongCsv('title,artist\nTrack,Artist')).toThrow(
      'CSV must have a youtubeId column.',
    );
  });

  it('rejects rows with invalid YouTube IDs', () => {
    expect(() => parseSongCsv('title,artist,youtubeId\nTrack,Artist,short-id')).toThrow(
      'invalid YouTube video ID',
    );
  });

  it('rejects unclosed quoted values', () => {
    expect(() => parseSongCsv('title,artist,youtubeId\n"Track,Artist,abcdefghijk')).toThrow(
      'unclosed quoted field',
    );
  });
});
