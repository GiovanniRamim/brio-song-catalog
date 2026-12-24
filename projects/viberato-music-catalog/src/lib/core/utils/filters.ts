import { Song } from '../models/interfaces';

export function filterSongs(songs: readonly Song[], query: string): Song[] {
  const needle = query.trim().toLocaleLowerCase();
  return songs.filter((song) =>
    [song.title, song.artist, song.album].some((v) => v.toLocaleLowerCase().includes(needle)),
  );
}
