export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  youtubeId: string;
}

export type PlaybackState = 'Playing' | 'Paused' | 'Stopped' | 'Empty';

export type PlaybackSource =
  | { type: 'repository' }
  | { type: 'queue' }
  | { type: 'playlist'; playlistId: string }
  | { type: 'history' };

export interface SongRecord extends Song {
  recordId: string;
  playedAt: string;
  source: PlaybackSource;
}

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
}
